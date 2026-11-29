import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AdminApplicationItem,
  AdminCandidateSummary,
  Application,
  Job,
  SkillTestAttemptStart,
  SkillTestSubmitResult,
  SkillTestViolationReason,
  UserProfile,
} from '../src/types/index.ts';
import { isValidStateAndDistrict } from '../src/data/indiaStatesDistricts.ts';
import { SAMPLE_JOBS } from '../src/data/sampleJobs.ts';
import {
  getSkillTestQuestions,
  gradeSkillTestAttempt,
  SKILL_TEST_DURATION_SECONDS,
  SKILL_TEST_PASS_PERCENT,
  stripQuestionAnswers,
  type SkillQuestionWithAnswer,
} from './skillTests.ts';

export interface StoredUserRecord {
  profile: UserProfile;
  passwordHash: string | null;
  savedJobIds: string[];
  applications: Application[];
  createdAt: string;
}

interface SessionRecord {
  userId: string;
  expiresAt: number;
}

interface AdminSessionRecord {
  expiresAt: number;
}

interface AdminConfig {
  passcodeHash: string | null;
}

interface StoredSkillTestAttempt {
  attemptId: string;
  userId: string;
  skill: string;
  questions: SkillQuestionWithAnswer[];
  startedAt: number;
  expiresAt: number;
  submitted: boolean;
}

interface DatabaseSchema {
  users: Record<string, StoredUserRecord>;
  sessions: Record<string, SessionRecord>;
  jobs: Job[];
  catalogVersion?: number;
  adminConfig: AdminConfig;
  adminSessions: Record<string, AdminSessionRecord>;
  skillTestAttempts: Record<string, StoredSkillTestAttempt>;
}

const CURRENT_CATALOG_VERSION = 3;

export interface AuthResponsePayload {
  user: UserProfile;
  savedJobIds: string[];
  applications: Application[];
  token: string;
  sessionExpiresAt: number;
}

export interface SessionDataPayload {
  user: UserProfile | null;
  savedJobIds: string[];
  applications: Application[];
  sessionExpiresAt: number | null;
}

export class StoreError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function cloneProfile(profile: UserProfile): UserProfile {
  return {
    ...profile,
    skills: [...profile.skills],
    certifications: [...profile.certifications],
    languages: [...profile.languages],
  };
}

function cloneJob(job: Job): Job {
  return {
    ...job,
    requiredSkills: [...job.requiredSkills],
    preferredSkills: [...job.preferredSkills],
    responsibilities: [...job.responsibilities],
    perks: [...job.perks],
  };
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf-8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf-8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

const ALLOWED_APPLICATION_STATUSES: Application['status'][] = [
  'Submitted',
  'Under Review',
  'Interview Shortlisted',
  'Assessment Pending',
  'Offer Extended',
];

export interface AuthStoreOptions {
  sessionTtlMs?: number;
  now?: () => number;
}

export function createAuthStore(dbFilePath: string, options: AuthStoreOptions = {}) {
  const resolvedPath = path.resolve(dbFilePath);
  const dirPath = path.dirname(resolvedPath);
  const sessionTtlMs = options.sessionTtlMs ?? SESSION_TTL_MS;
  const nowFn = options.now ?? (() => Date.now());

  function ensureSeededDb(): DatabaseSchema {
    fs.mkdirSync(dirPath, { recursive: true });
    let db: DatabaseSchema | null = null;

    if (fs.existsSync(resolvedPath)) {
      try {
        const raw = fs.readFileSync(resolvedPath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
        if (parsed && typeof parsed === 'object' && parsed.users && parsed.sessions) {
          db = {
            users: parsed.users,
            sessions: parsed.sessions,
            jobs: Array.isArray(parsed.jobs) && parsed.jobs.length > 0 ? parsed.jobs : [],
            catalogVersion: typeof parsed.catalogVersion === 'number' ? parsed.catalogVersion : 1,
            adminConfig: parsed.adminConfig && typeof parsed.adminConfig === 'object'
              ? { passcodeHash: parsed.adminConfig.passcodeHash ?? null }
              : { passcodeHash: null },
            adminSessions: parsed.adminSessions && typeof parsed.adminSessions === 'object'
              ? parsed.adminSessions
              : {},
            skillTestAttempts: parsed.skillTestAttempts && typeof parsed.skillTestAttempts === 'object'
              ? parsed.skillTestAttempts
              : {},
          };
        }
      } catch {
        db = null;
      }
    }

    let dirty = false;
    if (!db) {
      db = {
        users: {},
        sessions: {},
        jobs: [],
        catalogVersion: CURRENT_CATALOG_VERSION,
        adminConfig: { passcodeHash: null },
        adminSessions: {},
        skillTestAttempts: {},
      };
      dirty = true;
    }

    // Purge any legacy demo candidate accounts if upgrading an existing DB file
    for (const [uid, record] of Object.entries(db.users)) {
      if (uid === 'user-ramesh' || (record as StoredUserRecord & { isDemo?: boolean }).isDemo) {
        delete db.users[uid];
        dirty = true;
      }
    }
    for (const [tokenHash, session] of Object.entries(db.sessions)) {
      if (!db.users[session.userId]) {
        delete db.sessions[tokenHash];
        dirty = true;
      }
    }

    // Seed default sample jobs if none persisted yet
    if (!Array.isArray(db.jobs) || db.jobs.length === 0) {
      db.jobs = SAMPLE_JOBS.map(cloneJob);
      db.catalogVersion = CURRENT_CATALOG_VERSION;
      dirty = true;
    } else if ((db.catalogVersion ?? 1) < CURRENT_CATALOG_VERSION) {
      const existingIds = new Set(db.jobs.map((j) => j.id));
      for (const sample of SAMPLE_JOBS) {
        if (!existingIds.has(sample.id)) {
          db.jobs.push(cloneJob(sample));
        }
      }
      db.catalogVersion = CURRENT_CATALOG_VERSION;
      dirty = true;
    }

    if (dirty) {
      saveDb(db);
    }

    return db;
  }

  function saveDb(db: DatabaseSchema): void {
    fs.mkdirSync(dirPath, { recursive: true });
    const tmpPath = `${resolvedPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tmpPath, resolvedPath);
  }

  function pruneExpiredSessions(db: DatabaseSchema): boolean {
    const now = nowFn();
    let changed = false;
    for (const [tokenHash, session] of Object.entries(db.sessions)) {
      const user = db.users[session.userId];
      if (session.expiresAt <= now || !user || user.profile.suspended) {
        delete db.sessions[tokenHash];
        changed = true;
      }
    }
    for (const [tokenHash, session] of Object.entries(db.adminSessions)) {
      if (session.expiresAt <= now) {
        delete db.adminSessions[tokenHash];
        changed = true;
      }
    }
    return changed;
  }

  function issueSession(db: DatabaseSchema, userId: string): { token: string; expiresAt: number } {
    pruneExpiredSessions(db);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = nowFn() + sessionTtlMs;
    db.sessions[hashToken(rawToken)] = {
      userId,
      expiresAt,
    };
    saveDb(db);
    return { token: rawToken, expiresAt };
  }

  function issueAdminSession(db: DatabaseSchema): { token: string; expiresAt: number } {
    pruneExpiredSessions(db);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = nowFn() + sessionTtlMs;
    db.adminSessions[hashToken(rawToken)] = { expiresAt };
    saveDb(db);
    return { token: rawToken, expiresAt };
  }

  // Initialize database file at startup
  ensureSeededDb();

  return {
    signupUser(input: {
      name: string;
      email: string;
      phone: string;
      password: string;
      district: string;
      state?: string;
      education?: string;
      targetRole?: string;
      skills?: string[];
      resumeFileName?: string;
      resumeFileSize?: string;
    }): AuthResponsePayload {
      const db = ensureSeededDb();

      const cleanName = input.name.trim();
      const cleanEmail = normalizeEmail(input.email);
      const cleanPhoneDigits = normalizePhoneDigits(input.phone);
      const cleanState = (input.state || '').trim();
      const cleanDistrict = input.district.trim();

      if (!cleanName) {
        throw new StoreError('Full name is required.', 400);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
        throw new StoreError('Enter a valid email address.', 400);
      }
      if (!/^\d{10}$/.test(cleanPhoneDigits)) {
        throw new StoreError('Enter a valid 10-digit mobile number.', 400);
      }
      if (!input.password || input.password.length < 6) {
        throw new StoreError('Password must be at least 6 characters.', 400);
      }
      if (!cleanState) {
        throw new StoreError('State / Union Territory of India is required.', 400);
      }
      if (!cleanDistrict) {
        throw new StoreError('District is required.', 400);
      }
      if (!isValidStateAndDistrict(cleanState, cleanDistrict)) {
        throw new StoreError('Please select a valid State and corresponding District of India.', 400);
      }

      // Check duplicate email or mobile
      for (const existing of Object.values(db.users)) {
        if (normalizeEmail(existing.profile.email) === cleanEmail) {
          throw new StoreError('An account with this email ID already exists. Please sign in.', 409);
        }
        if (normalizePhoneDigits(existing.profile.phone) === cleanPhoneDigits) {
          throw new StoreError('An account with this mobile number already exists. Please sign in.', 409);
        }
      }

      const userId = `user-${crypto.randomUUID()}`;
      const newProfile: UserProfile = {
        id: userId,
        name: cleanName,
        email: cleanEmail,
        phone: `+91 ${cleanPhoneDigits}`,
        district: cleanDistrict,
        state: cleanState,
        education: input.education?.trim() || 'B.Tech Computer Science / IT',
        college: 'Regional Technical Institute',
        passingYear: '2026',
        targetRole: input.targetRole?.trim() || 'Junior Web Developer',
        skills: [],
        certifications: ['Skill India Portal Registered'],
        languages: ['Hindi', 'English'],
        resumeUploaded: Boolean(input.resumeFileName),
        resumeFileName: input.resumeFileName?.trim() || undefined,
        resumeFileSize: input.resumeFileSize?.trim() || undefined,
      };

      db.users[userId] = {
        profile: newProfile,
        passwordHash: hashPassword(input.password),
        savedJobIds: [],
        applications: [],
        createdAt: new Date().toISOString(),
      };

      const session = issueSession(db, userId);

      return {
        user: cloneProfile(newProfile),
        savedJobIds: [],
        applications: [],
        token: session.token,
        sessionExpiresAt: session.expiresAt,
      };
    },

    loginUser(identifier: string, password: string): AuthResponsePayload {
      const db = ensureSeededDb();
      const rawIdentifier = identifier.trim();
      if (!rawIdentifier || !password) {
        throw new StoreError('Email or mobile number and password are required.', 400);
      }

      const emailTarget = normalizeEmail(rawIdentifier);
      const phoneDigits = normalizePhoneDigits(rawIdentifier);
      const isPhoneLookup = /^\d{10}$/.test(phoneDigits) && !rawIdentifier.includes('@');

      const matched = Object.values(db.users).find((record) => {
        if (isPhoneLookup) {
          return normalizePhoneDigits(record.profile.phone) === phoneDigits;
        }
        return normalizeEmail(record.profile.email) === emailTarget;
      });

      if (!matched) {
        throw new StoreError('Invalid email/mobile number or password.', 401);
      }

      if (matched.profile.suspended) {
        throw new StoreError('This candidate account has been suspended by an administrator.', 403);
      }

      if (!verifyPassword(password, matched.passwordHash)) {
        throw new StoreError('Invalid email/mobile number or password.', 401);
      }

      const session = issueSession(db, matched.profile.id);

      return {
        user: cloneProfile(matched.profile),
        savedJobIds: [...matched.savedJobIds],
        applications: matched.applications.map((a) => ({ ...a })),
        token: session.token,
        sessionExpiresAt: session.expiresAt,
      };
    },

    getSessionData(rawToken: string | null | undefined): SessionDataPayload {
      if (!rawToken) {
        return { user: null, savedJobIds: [], applications: [], sessionExpiresAt: null };
      }

      const db = ensureSeededDb();
      const pruned = pruneExpiredSessions(db);
      const session = db.sessions[hashToken(rawToken)];
      if (!session) {
        if (pruned) saveDb(db);
        return { user: null, savedJobIds: [], applications: [], sessionExpiresAt: null };
      }

      const record = db.users[session.userId];
      if (!record) {
        delete db.sessions[hashToken(rawToken)];
        saveDb(db);
        return { user: null, savedJobIds: [], applications: [], sessionExpiresAt: null };
      }

      if (pruned) saveDb(db);

      return {
        user: cloneProfile(record.profile),
        savedJobIds: [...record.savedJobIds],
        applications: record.applications.map((a) => ({ ...a })),
        sessionExpiresAt: session.expiresAt,
      };
    },

    logoutSession(rawToken: string | null | undefined): void {
      if (!rawToken) return;
      const db = ensureSeededDb();
      const key = hashToken(rawToken);
      if (db.sessions[key]) {
        delete db.sessions[key];
        saveDb(db);
      }
    },

    updateProfile(
      userId: string,
      patch: {
        skills?: string[];
        targetRole?: string;
        resumeUploaded?: boolean;
        resumeFileName?: string;
        resumeFileSize?: string;
      }
    ): UserProfile {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      if (Array.isArray(patch.skills)) {
        const existingLower = new Set(record.profile.skills.map((s) => s.trim().toLowerCase()));
        const deduped: string[] = [];
        for (const s of patch.skills) {
          const trimmed = s.trim();
          if (!trimmed) continue;
          if (!existingLower.has(trimmed.toLowerCase())) {
            throw new StoreError(
              'New skills cannot be added directly. Pass the online skill verification test first.',
              400
            );
          }
          if (!deduped.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
            deduped.push(trimmed);
          }
        }
        record.profile.skills = deduped;
      }

      if (typeof patch.targetRole === 'string' && patch.targetRole.trim()) {
        record.profile.targetRole = patch.targetRole.trim();
      }

      if (typeof patch.resumeUploaded === 'boolean') {
        record.profile.resumeUploaded = patch.resumeUploaded;
      }
      if (typeof patch.resumeFileName === 'string' && patch.resumeFileName.trim()) {
        record.profile.resumeFileName = patch.resumeFileName.trim();
        record.profile.resumeUploaded = true;
      }
      if (typeof patch.resumeFileSize === 'string') {
        record.profile.resumeFileSize = patch.resumeFileSize.trim() || undefined;
      }

      saveDb(db);
      return cloneProfile(record.profile);
    },

    startSkillTestAttempt(userId: string, skillName: string): SkillTestAttemptStart {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      const cleanSkill = skillName.trim();
      if (!cleanSkill) {
        throw new StoreError('Skill name is required to start an assessment.', 400);
      }

      if (record.profile.skills.some((s) => s.trim().toLowerCase() === cleanSkill.toLowerCase())) {
        throw new StoreError(`"${cleanSkill}" is already verified on your profile.`, 409);
      }

      const questions = getSkillTestQuestions(cleanSkill);
      const attemptId = `test-${crypto.randomUUID()}`;
      const startedAt = nowFn();
      const expiresAt = startedAt + SKILL_TEST_DURATION_SECONDS * 1000;

      db.skillTestAttempts[attemptId] = {
        attemptId,
        userId,
        skill: cleanSkill,
        questions,
        startedAt,
        expiresAt,
        submitted: false,
      };
      saveDb(db);

      return {
        attemptId,
        skill: cleanSkill,
        durationSeconds: SKILL_TEST_DURATION_SECONDS,
        passScorePercent: SKILL_TEST_PASS_PERCENT,
        totalQuestions: questions.length,
        startedAt,
        expiresAt,
        questions: stripQuestionAnswers(questions),
      };
    },

    submitSkillTestAttempt(
      userId: string,
      attemptId: string,
      input: {
        answers?: Record<string, number>;
        violationReason?: SkillTestViolationReason | null;
      }
    ): SkillTestSubmitResult {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      const attempt = db.skillTestAttempts[attemptId];
      if (!attempt || attempt.userId !== userId) {
        throw new StoreError('Skill test attempt not found.', 404);
      }
      if (attempt.submitted) {
        throw new StoreError('This skill test attempt has already been submitted.', 409);
      }

      attempt.submitted = true;
      let violation: SkillTestViolationReason | null = input.violationReason ?? null;
      if (!violation && nowFn() > attempt.expiresAt + 10_000) {
        violation = 'timeout';
      }

      const graded = gradeSkillTestAttempt({
        questions: attempt.questions,
        answers: input.answers && typeof input.answers === 'object' ? input.answers : {},
        violationReason: violation,
      });

      let skillAdded = false;
      if (graded.passed && !graded.disqualified) {
        const alreadyHas = record.profile.skills.some(
          (s) => s.trim().toLowerCase() === attempt.skill.toLowerCase()
        );
        if (!alreadyHas) {
          record.profile.skills = [...record.profile.skills, attempt.skill];
          skillAdded = true;
        }
      }

      saveDb(db);

      return {
        attemptId: attempt.attemptId,
        skill: attempt.skill,
        passed: graded.passed,
        disqualified: graded.disqualified,
        violationReason: graded.violationReason,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        scorePercent: graded.scorePercent,
        skillAdded,
        user: cloneProfile(record.profile),
      };
    },

    toggleSavedJob(userId: string, jobId: string): { savedJobIds: string[]; saved: boolean } {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      const cleanJobId = jobId.trim();
      if (!cleanJobId) {
        throw new StoreError('Job ID is required.', 400);
      }

      const exists = record.savedJobIds.includes(cleanJobId);
      if (exists) {
        record.savedJobIds = record.savedJobIds.filter((id) => id !== cleanJobId);
      } else {
        record.savedJobIds = [...record.savedJobIds, cleanJobId];
      }

      saveDb(db);
      return { savedJobIds: [...record.savedJobIds], saved: !exists };
    },

    submitApplication(
      userId: string,
      input: {
        jobId: string;
        jobTitle: string;
        company: string;
        applicantName: string;
        applicantPhone: string;
        coverNote?: string;
        expectedSalary?: string;
      }
    ): { application: Application; applications: Application[] } {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      if (!input.jobId?.trim() || !input.jobTitle?.trim() || !input.company?.trim()) {
        throw new StoreError('Missing job details.', 400);
      }
      if (!input.applicantName?.trim() || !input.applicantPhone?.trim()) {
        throw new StoreError('Applicant name and mobile number are required.', 400);
      }

      if (record.applications.some((app) => app.jobId === input.jobId)) {
        throw new StoreError('You have already submitted an application for this position.', 409);
      }

      const newApp: Application = {
        id: `app-${crypto.randomUUID().slice(0, 8)}`,
        jobId: input.jobId.trim(),
        jobTitle: input.jobTitle.trim(),
        company: input.company.trim(),
        appliedDate: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'Submitted',
        applicantName: input.applicantName.trim(),
        applicantPhone: input.applicantPhone.trim(),
        coverNote: input.coverNote?.trim() || '',
        expectedSalary: input.expectedSalary?.trim() || '',
      };

      record.applications = [newApp, ...record.applications];
      saveDb(db);

      return {
        application: { ...newApp },
        applications: record.applications.map((a) => ({ ...a })),
      };
    },

    withdrawApplication(userId: string, appId: string): Application[] {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }

      const beforeLen = record.applications.length;
      record.applications = record.applications.filter((app) => app.id !== appId);
      if (record.applications.length === beforeLen) {
        throw new StoreError('Application not found.', 404);
      }

      saveDb(db);
      return record.applications.map((a) => ({ ...a }));
    },

    getJobs(): Job[] {
      const db = ensureSeededDb();
      return db.jobs.map(cloneJob);
    },

    hasClaimedAdminPasscode(): boolean {
      const db = ensureSeededDb();
      return Boolean(db.adminConfig.passcodeHash);
    },

    claimAdminPasscode(passcode: string, envPasscode?: string): { token: string; expiresAt: number } {
      if (envPasscode && envPasscode.trim().length > 0) {
        throw new StoreError('Admin passcode is already configured in server environment settings.', 409);
      }
      const db = ensureSeededDb();
      if (db.adminConfig.passcodeHash) {
        throw new StoreError('Admin console has already been claimed. Please sign in with the admin passcode.', 409);
      }
      const clean = passcode.trim();
      if (clean.length < 8) {
        throw new StoreError('Admin passcode must be at least 8 characters.', 400);
      }
      db.adminConfig.passcodeHash = hashPassword(clean);
      const session = issueAdminSession(db);
      return session;
    },

    loginAdmin(passcode: string, envPasscode?: string): { token: string; expiresAt: number } {
      const clean = passcode.trim();
      if (!clean) {
        throw new StoreError('Admin passcode is required.', 400);
      }

      const db = ensureSeededDb();
      const configuredEnv = envPasscode?.trim() || '';

      if (configuredEnv) {
        if (!timingSafeStringMatch(clean, configuredEnv)) {
          throw new StoreError('Invalid admin passcode.', 401);
        }
        return issueAdminSession(db);
      }

      if (!db.adminConfig.passcodeHash) {
        throw new StoreError('Admin passcode has not been configured yet. Complete initial admin setup.', 409);
      }

      if (!verifyPassword(clean, db.adminConfig.passcodeHash)) {
        throw new StoreError('Invalid admin passcode.', 401);
      }

      return issueAdminSession(db);
    },

    getAdminSession(rawToken: string | null | undefined): { authenticated: boolean; expiresAt: number | null } {
      if (!rawToken) {
        return { authenticated: false, expiresAt: null };
      }
      const db = ensureSeededDb();
      const pruned = pruneExpiredSessions(db);
      const session = db.adminSessions[hashToken(rawToken)];
      if (!session) {
        if (pruned) saveDb(db);
        return { authenticated: false, expiresAt: null };
      }
      if (pruned) saveDb(db);
      return { authenticated: true, expiresAt: session.expiresAt };
    },

    logoutAdminSession(rawToken: string | null | undefined): void {
      if (!rawToken) return;
      const db = ensureSeededDb();
      const key = hashToken(rawToken);
      if (db.adminSessions[key]) {
        delete db.adminSessions[key];
        saveDb(db);
      }
    },

    getAdminOverview(): {
      jobs: Job[];
      candidates: AdminCandidateSummary[];
      applications: AdminApplicationItem[];
      stats: {
        totalCandidates: number;
        totalJobs: number;
        totalApplications: number;
        shortlistedCount: number;
      };
    } {
      const db = ensureSeededDb();
      const candidates: AdminCandidateSummary[] = Object.values(db.users).map((record) => ({
        profile: cloneProfile(record.profile),
        savedCount: record.savedJobIds.length,
        applicationCount: record.applications.length,
        createdAt: record.createdAt,
      }));

      const applications: AdminApplicationItem[] = [];
      let shortlistedCount = 0;
      for (const record of Object.values(db.users)) {
        for (const app of record.applications) {
          if (app.status === 'Interview Shortlisted' || app.status === 'Offer Extended') {
            shortlistedCount += 1;
          }
          applications.push({
            userId: record.profile.id,
            userEmail: record.profile.email,
            userDistrict: `${record.profile.district}, ${record.profile.state}`,
            application: { ...app },
          });
        }
      }

      return {
        jobs: db.jobs.map(cloneJob),
        candidates,
        applications,
        stats: {
          totalCandidates: candidates.length,
          totalJobs: db.jobs.length,
          totalApplications: applications.length,
          shortlistedCount,
        },
      };
    },

    createJob(input: {
      title: string;
      company: string;
      category?: string;
      district: string;
      state: string;
      salary: string;
      salaryMinNum?: number;
      vacancies?: number;
      jobType?: Job['jobType'];
      workMode?: Job['workMode'];
      isRuralFriendly?: boolean;
      education?: string;
      description: string;
      requiredSkills: string[];
    }): Job {
      const db = ensureSeededDb();
      const title = input.title?.trim() || '';
      const company = input.company?.trim() || '';
      const district = input.district?.trim() || '';
      const state = input.state?.trim() || '';
      const salary = input.salary?.trim() || '';
      const description = input.description?.trim() || '';

      if (!title || !company || !district || !state || !salary || !description) {
        throw new StoreError('Title, company, district, state, salary, and description are required.', 400);
      }

      const skills = Array.isArray(input.requiredSkills)
        ? input.requiredSkills.map((s) => s.trim()).filter(Boolean)
        : [];
      if (skills.length === 0) {
        throw new StoreError('At least one required skill must be provided.', 400);
      }

      const words = company.split(/\s+/).filter(Boolean);
      const companyLogoText =
        words.length >= 2
          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
          : company.slice(0, 2).toUpperCase();

      const newJob: Job = {
        id: `job-ks-${crypto.randomUUID().slice(0, 6)}`,
        title,
        company,
        companyLogoText,
        logoBgColor: '#0B2620',
        category: input.category?.trim() || 'IT & Software Development',
        location: `${district}, ${state}`,
        district,
        state,
        isRuralFriendly: input.isRuralFriendly !== false,
        jobType: input.jobType || 'Full-time',
        experienceLevel: input.jobType === 'Internship' ? 'Internship' : 'Fresher (0-1 yrs)',
        salary,
        salaryMinNum: Number.isFinite(input.salaryMinNum) && Number(input.salaryMinNum) > 0 ? Number(input.salaryMinNum) : 240000,
        vacancies: Number.isFinite(input.vacancies) && Number(input.vacancies) > 0 ? Math.floor(Number(input.vacancies)) : 5,
        postedDaysAgo: 0,
        requiredSkills: skills,
        preferredSkills: ['Problem Solving', 'Team Communication'],
        education: input.education?.trim() || 'B.Tech / BCA / Diploma / Any Graduate',
        description,
        responsibilities: [
          `Collaborate with the ${company} team on verified entry-level deliverables.`,
          'Follow standard quality, documentation, and reporting practices.',
        ],
        perks: ['Structured fresher onboarding', 'Mentorship & career progression'],
        aboutCompany: `${company} hires entry-level and rural talent via KaushalSetu AI.`,
        workMode: input.workMode || 'On-site',
      };

      db.jobs = [newJob, ...db.jobs];
      saveDb(db);
      return cloneJob(newJob);
    },

    updateJob(
      jobId: string,
      patch: {
        title?: string;
        salary?: string;
        vacancies?: number;
        isRuralFriendly?: boolean;
        workMode?: Job['workMode'];
      }
    ): Job {
      const db = ensureSeededDb();
      const target = db.jobs.find((j) => j.id === jobId);
      if (!target) {
        throw new StoreError('Job posting not found.', 404);
      }

      if (typeof patch.title === 'string' && patch.title.trim()) {
        target.title = patch.title.trim();
      }
      if (typeof patch.salary === 'string' && patch.salary.trim()) {
        target.salary = patch.salary.trim();
      }
      if (typeof patch.vacancies === 'number' && Number.isFinite(patch.vacancies) && patch.vacancies >= 1) {
        target.vacancies = Math.floor(patch.vacancies);
      }
      if (typeof patch.isRuralFriendly === 'boolean') {
        target.isRuralFriendly = patch.isRuralFriendly;
      }
      if (patch.workMode === 'On-site' || patch.workMode === 'Hybrid' || patch.workMode === 'Remote') {
        target.workMode = patch.workMode;
      }

      saveDb(db);
      return cloneJob(target);
    },

    deleteJob(jobId: string): Job[] {
      const db = ensureSeededDb();
      const before = db.jobs.length;
      db.jobs = db.jobs.filter((j) => j.id !== jobId);
      if (db.jobs.length === before) {
        throw new StoreError('Job posting not found.', 404);
      }
      for (const user of Object.values(db.users)) {
        user.savedJobIds = user.savedJobIds.filter((id) => id !== jobId);
      }
      saveDb(db);
      return db.jobs.map(cloneJob);
    },

    updateApplicationStatus(userId: string, appId: string, status: Application['status']): Application {
      if (!ALLOWED_APPLICATION_STATUSES.includes(status)) {
        throw new StoreError('Invalid application status.', 400);
      }
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }
      const targetApp = record.applications.find((a) => a.id === appId);
      if (!targetApp) {
        throw new StoreError('Application not found.', 404);
      }
      targetApp.status = status;
      saveDb(db);
      return { ...targetApp };
    },

    setCandidateSuspended(userId: string, suspended: boolean): UserProfile {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }
      record.profile.suspended = suspended;
      if (suspended) {
        for (const [tokenHash, session] of Object.entries(db.sessions)) {
          if (session.userId === userId) {
            delete db.sessions[tokenHash];
          }
        }
      }
      saveDb(db);
      return cloneProfile(record.profile);
    },

    deleteCandidate(userId: string): void {
      const db = ensureSeededDb();
      const record = db.users[userId];
      if (!record) {
        throw new StoreError('Candidate account not found.', 404);
      }
      delete db.users[userId];
      for (const [tokenHash, session] of Object.entries(db.sessions)) {
        if (session.userId === userId) {
          delete db.sessions[tokenHash];
        }
      }
      saveDb(db);
    },
  };
}

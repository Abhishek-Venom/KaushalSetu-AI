import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAuthStore, StoreError } from './store.ts';

function withTempStore(fn: (store: ReturnType<typeof createAuthStore>, dbPath: string) => void) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaushalsetu-test-'));
  const dbPath = path.join(tmpDir, 'db.json');
  try {
    const store = createAuthStore(dbPath);
    fn(store, dbPath);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('database starts with zero demo candidates and purges legacy user-ramesh records', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaushalsetu-purge-'));
  const dbPath = path.join(tmpDir, 'db.json');
  try {
    const freshStore = createAuthStore(dbPath);
    assert.equal(freshStore.getAdminOverview().candidates.length, 0);

    // Simulate legacy DB file containing user-ramesh
    const raw = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    raw.users['user-ramesh'] = {
      profile: {
        id: 'user-ramesh',
        name: 'Ramesh Kumar',
        email: 'ramesh@example.com',
        phone: '+91 9835041234',
        district: 'Gaya',
        state: 'Bihar',
        education: 'B.Tech',
        college: 'GEC',
        passingYear: '2026',
        targetRole: 'Junior Web Developer',
        skills: ['React'],
        certifications: [],
        languages: ['Hindi'],
        resumeUploaded: false,
      },
      passwordHash: null,
      isDemo: true,
      savedJobIds: [],
      applications: [],
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(dbPath, JSON.stringify(raw, null, 2), 'utf-8');

    const upgradedStore = createAuthStore(dbPath);
    assert.equal(upgradedStore.getAdminOverview().candidates.length, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('signup persists user with compulsory State/District and allows sign in across restarts', () => {
  withTempStore((store, dbPath) => {
    const created = store.signupUser({
      name: 'Anjali Sharma',
      email: 'Anjali.Sharma@gmail.com',
      phone: '9835099887',
      password: 'password123',
      state: 'Bihar',
      district: 'Muzaffarpur',
      education: 'B.Tech Computer Science / IT',
      skills: ['HTML5 & CSS3', 'React'],
      resumeFileName: 'anjali_cv.pdf',
      resumeFileSize: '180 KB',
    });

    assert.equal(created.user.name, 'Anjali Sharma');
    assert.equal(created.user.email, 'anjali.sharma@gmail.com');
    assert.equal(created.user.phone, '+91 9835099887');
    assert.equal(created.user.state, 'Bihar');
    assert.equal(created.user.district, 'Muzaffarpur');
    assert.equal(created.user.resumeFileName, 'anjali_cv.pdf');
    assert.ok(created.token);

    // Log out
    store.logoutSession(created.token);
    assert.equal(store.getSessionData(created.token).user, null);

    // Re-instantiate store to simulate server restart and sign back in by email
    const reloadedStore = createAuthStore(dbPath);
    const loggedInByEmail = reloadedStore.loginUser('anjali.sharma@gmail.com', 'password123');
    assert.equal(loggedInByEmail.user.id, created.user.id);
    assert.equal(loggedInByEmail.user.resumeFileName, 'anjali_cv.pdf');

    // Sign back in by 10-digit mobile number
    const loggedInByMobile = reloadedStore.loginUser('9835099887', 'password123');
    assert.equal(loggedInByMobile.user.id, created.user.id);

    // Wrong password rejected
    assert.throws(
      () => reloadedStore.loginUser('anjali.sharma@gmail.com', 'wrongpass'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 401
    );
  });
});

test('signup enforces compulsory valid Indian State and corresponding District', () => {
  withTempStore((store) => {
    // Missing state
    assert.throws(
      () =>
        store.signupUser({
          name: 'Test Candidate',
          email: 'nostate@example.com',
          phone: '9811122201',
          password: 'password123',
          state: '',
          district: 'Patna',
        }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 400
    );

    // Missing district
    assert.throws(
      () =>
        store.signupUser({
          name: 'Test Candidate',
          email: 'nodistrict@example.com',
          phone: '9811122202',
          password: 'password123',
          state: 'Maharashtra',
          district: '',
        }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 400
    );

    // Mismatched state and district
    assert.throws(
      () =>
        store.signupUser({
          name: 'Test Candidate',
          email: 'mismatch@example.com',
          phone: '9811122203',
          password: 'password123',
          state: 'Maharashtra',
          district: 'Patna',
        }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 400
    );

    // Valid pair across another Indian state succeeds
    const valid = store.signupUser({
      name: 'Priya Nair',
      email: 'priya.nair@example.com',
      phone: '9811122204',
      password: 'password123',
      state: 'Tamil Nadu',
      district: 'Coimbatore',
    });
    assert.equal(valid.user.state, 'Tamil Nadu');
    assert.equal(valid.user.district, 'Coimbatore');
  });
});

test('signup rejects duplicate email or mobile number', () => {
  withTempStore((store) => {
    store.signupUser({
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      phone: '9811122233',
      password: 'password123',
      state: 'Bihar',
      district: 'Patna',
    });

    assert.throws(
      () =>
        store.signupUser({
          name: 'Another Ravi',
          email: 'ravi@example.com',
          phone: '9811122244',
          password: 'password123',
          state: 'Bihar',
          district: 'Patna',
        }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 409
    );

    assert.throws(
      () =>
        store.signupUser({
          name: 'Another Phone',
          email: 'other@example.com',
          phone: '9811122233',
          password: 'password123',
          state: 'Bihar',
          district: 'Patna',
        }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 409
    );
  });
});

test('candidate saved jobs and applications persist across login cycles', () => {
  withTempStore((store) => {
    const created = store.signupUser({
      name: 'Sita Devi',
      email: 'sita@example.com',
      phone: '9988776655',
      password: 'password123',
      state: 'Bihar',
      district: 'Gaya',
    });

    const toggled = store.toggleSavedJob(created.user.id, 'job-ks-02');
    assert.equal(toggled.saved, true);
    assert.deepEqual(toggled.savedJobIds, ['job-ks-02']);

    store.submitApplication(created.user.id, {
      jobId: 'job-ks-02',
      jobTitle: 'AI & Python Trainee Engineer',
      company: 'Bharat AI Labs',
      applicantName: 'Sita Devi',
      applicantPhone: '+91 9988776655',
    });

    const afterLogin = store.loginUser('sita@example.com', 'password123');
    assert.deepEqual(afterLogin.savedJobIds, ['job-ks-02']);
    assert.equal(afterLogin.applications.length, 1);
    assert.equal(afterLogin.applications[0].jobId, 'job-ks-02');
  });
});

test('sessions issue a 30-minute TTL and automatically expire after 30 minutes', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaushalsetu-ttl-'));
  const dbPath = path.join(tmpDir, 'db.json');
  let fakeNow = 1_700_000_000_000;

  try {
    const store = createAuthStore(dbPath, { now: () => fakeNow });

    // Signup starts 30-minute session
    const signup = store.signupUser({
      name: 'Timer Tester',
      email: 'timer@example.com',
      phone: '9123456780',
      password: 'password123',
      state: 'Bihar',
      district: 'Patna',
    });
    assert.equal(signup.sessionExpiresAt, fakeNow + 30 * 60 * 1000);

    // Still valid at 29m 59s
    fakeNow += 29 * 60 * 1000 + 59 * 1000;
    const validCheck = store.getSessionData(signup.token);
    assert.equal(validCheck.user?.id, signup.user.id);
    assert.equal(validCheck.sessionExpiresAt, signup.sessionExpiresAt);

    // Automatically expired at exact 30m mark
    fakeNow += 1000;
    const expiredCheck = store.getSessionData(signup.token);
    assert.equal(expiredCheck.user, null);
    assert.equal(expiredCheck.sessionExpiresAt, null);

    // Re-login starts a fresh 30-minute session
    const relogin = store.loginUser('timer@example.com', 'password123');
    assert.equal(relogin.sessionExpiresAt, fakeNow + 30 * 60 * 1000);
    assert.equal(store.getSessionData(relogin.token).user?.id, signup.user.id);

    fakeNow += 30 * 60 * 1000;
    assert.equal(store.getSessionData(relogin.token).user, null);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('admin passcode claim, env override, job CRUD, application status, and candidate moderation work cleanly', () => {
  withTempStore((store) => {
    assert.equal(store.hasClaimedAdminPasscode(), false);

    // Claim fails below 8 characters
    assert.throws(
      () => store.claimAdminPasscode('short'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 400
    );

    // First-run claim succeeds and locks further claims
    const claimed = store.claimAdminPasscode('AdminPass#2026');
    assert.ok(claimed.token);
    assert.equal(store.hasClaimedAdminPasscode(), true);
    assert.equal(store.getAdminSession(claimed.token).authenticated, true);

    assert.throws(
      () => store.claimAdminPasscode('AnotherPass#2026'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 409
    );

    // Configured env passcode overrides claimed fallback hash
    assert.throws(
      () => store.loginAdmin('AdminPass#2026', 'EnvSecret#9999'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 401
    );
    const envLogin = store.loginAdmin('EnvSecret#9999', 'EnvSecret#9999');
    assert.equal(store.getAdminSession(envLogin.token).authenticated, true);

    // Create, update, and delete job
    const initialCount = store.getJobs().length;
    const createdJob = store.createJob({
      title: 'Rural Cloud Support Associate',
      company: 'GraminCloud Tech',
      district: 'Patna',
      state: 'Bihar',
      salary: '₹3.0 LPA',
      vacancies: 6,
      description: 'Support regional panchayat cloud portals.',
      requiredSkills: ['Linux', 'Networking'],
    });
    assert.equal(store.getJobs().length, initialCount + 1);

    const updatedJob = store.updateJob(createdJob.id, { vacancies: 10, salary: '₹3.4 LPA' });
    assert.equal(updatedJob.vacancies, 10);
    assert.equal(updatedJob.salary, '₹3.4 LPA');

    // Candidate signup, application status update, suspension, and deletion
    const candidate = store.signupUser({
      name: 'Kiran Devi',
      email: 'kiran@example.com',
      phone: '9876543210',
      password: 'password123',
      state: 'Bihar',
      district: 'Gaya',
    });
    const appRes = store.submitApplication(candidate.user.id, {
      jobId: createdJob.id,
      jobTitle: createdJob.title,
      company: createdJob.company,
      applicantName: candidate.user.name,
      applicantPhone: candidate.user.phone,
    });
    const updatedApp = store.updateApplicationStatus(
      candidate.user.id,
      appRes.application.id,
      'Interview Shortlisted'
    );
    assert.equal(updatedApp.status, 'Interview Shortlisted');

    // Suspending candidate revokes active token and blocks login
    const suspended = store.setCandidateSuspended(candidate.user.id, true);
    assert.equal(suspended.suspended, true);
    assert.equal(store.getSessionData(candidate.token).user, null);
    assert.throws(
      () => store.loginUser('kiran@example.com', 'password123'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 403
    );

    store.deleteCandidate(candidate.user.id);
    assert.equal(store.getAdminOverview().candidates.length, 0);
    store.deleteJob(createdJob.id);
    assert.equal(store.getJobs().length, initialCount);
  });
});

test('signup starts with 0 skills, updateProfile blocks unverified additions, and only passing proctored test adds skill', () => {
  withTempStore((store) => {
    const signup = store.signupUser({
      name: 'Skill Test User',
      email: 'skilltest@example.com',
      phone: '9822334455',
      password: 'password123',
      state: 'Bihar',
      district: 'Patna',
      skills: ['React', 'Python'],
    });

    // Even if skills array was passed in signup payload, initial skills must be empty
    assert.deepEqual(signup.user.skills, []);

    // Direct profile update cannot inject an unverified skill
    assert.throws(
      () => store.updateProfile(signup.user.id, { skills: ['React'] }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 400
    );

    // Start test for React (answers must NOT be leaked to client)
    const attempt1 = store.startSkillTestAttempt(signup.user.id, 'React');
    assert.equal(attempt1.questions.length, 10);
    assert.equal('correctIndex' in attempt1.questions[0], false);

    // Cheat violation (tab_switch) fails & disqualifies even if answers are right
    const cheatSubmit = store.submitSkillTestAttempt(signup.user.id, attempt1.attemptId, {
      answers: {
        'react-1': 1, 'react-2': 1, 'react-3': 1, 'react-4': 0, 'react-5': 1,
        'react-6': 0, 'react-7': 0, 'react-8': 0, 'react-9': 0, 'react-10': 0,
      },
      violationReason: 'tab_switch',
    });
    assert.equal(cheatSubmit.disqualified, true);
    assert.equal(cheatSubmit.passed, false);
    assert.equal(cheatSubmit.skillAdded, false);
    assert.deepEqual(cheatSubmit.user.skills, []);

    // Cannot replay same attemptId
    assert.throws(
      () => store.submitSkillTestAttempt(signup.user.id, attempt1.attemptId, { answers: {} }),
      (err: unknown) => err instanceof StoreError && err.statusCode === 409
    );

    // Start fresh attempt and pass legitimately (10/10 correct, no violation)
    const attempt2 = store.startSkillTestAttempt(signup.user.id, 'React');
    const passSubmit = store.submitSkillTestAttempt(signup.user.id, attempt2.attemptId, {
      answers: {
        'react-1': 1, 'react-2': 1, 'react-3': 1, 'react-4': 0, 'react-5': 1,
        'react-6': 0, 'react-7': 0, 'react-8': 0, 'react-9': 0, 'react-10': 0,
      },
    });
    assert.equal(passSubmit.passed, true);
    assert.equal(passSubmit.disqualified, false);
    assert.equal(passSubmit.skillAdded, true);
    assert.deepEqual(passSubmit.user.skills, ['React']);

    // Already verified skill cannot be re-added/tested unnecessarily
    assert.throws(
      () => store.startSkillTestAttempt(signup.user.id, 'React'),
      (err: unknown) => err instanceof StoreError && err.statusCode === 409
    );

    // Removing an already-verified skill via updateProfile still works
    const afterRemove = store.updateProfile(signup.user.id, { skills: [] });
    assert.deepEqual(afterRemove.skills, []);
  });
});


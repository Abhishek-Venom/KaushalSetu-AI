import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createAuthStore, StoreError } from './server/store.ts';
import { createCaptchaService } from './server/captcha.ts';
import {
  AiServiceError,
  mergeUserContext,
  validateCareerCoachInput,
  validateCoverNoteInput,
  validateMockInterviewInput,
  validateRoadmapInput,
} from './server/aiHelpers.ts';
import {
  generateBridgeRoadmap,
  generateCareerCoachReply,
  generateMockInterviewStep,
  generateTailoredCoverNote,
} from './server/ai.ts';
import type { UserProfile } from './src/types/index.ts';

interface AuthenticatedRequest extends Request {
  authUser?: UserProfile;
  authToken?: string;
}

const SESSION_COOKIE_NAME = 'ks_session';
const LOGGED_OUT_COOKIE_NAME = 'ks_logged_out';
const ADMIN_COOKIE_NAME = 'ks_admin_session';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const forwarded = req.headers['x-forwarded-proto'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim() === 'https';
  }
  return req.secure;
}

function appendCookie(res: Response, cookieStr: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

function setSessionCookies(req: Request, res: Response, token: string): void {
  const https = isHttpsRequest(req);
  const commonFlags = https
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/'
    : 'HttpOnly; Path=/';

  appendCookie(
    res,
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; ${commonFlags}; Max-Age=1800`
  );
  appendCookie(
    res,
    `${LOGGED_OUT_COOKIE_NAME}=; ${commonFlags}; Max-Age=0`
  );
}

function clearSessionCookies(req: Request, res: Response, markLoggedOut: boolean): void {
  const https = isHttpsRequest(req);
  const commonFlags = https
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/'
    : 'HttpOnly; Path=/';

  appendCookie(
    res,
    `${SESSION_COOKIE_NAME}=; ${commonFlags}; Max-Age=0`
  );
  if (markLoggedOut) {
    appendCookie(
      res,
      `${LOGGED_OUT_COOKIE_NAME}=1; ${commonFlags}; Max-Age=604800`
    );
  }
}

function setAdminSessionCookie(req: Request, res: Response, token: string): void {
  const https = isHttpsRequest(req);
  const commonFlags = https
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/'
    : 'HttpOnly; Path=/';

  appendCookie(
    res,
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; ${commonFlags}; Max-Age=1800`
  );
}

function clearAdminSessionCookie(req: Request, res: Response): void {
  const https = isHttpsRequest(req);
  const commonFlags = https
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/'
    : 'HttpOnly; Path=/';

  appendCookie(
    res,
    `${ADMIN_COOKIE_NAME}=; ${commonFlags}; Max-Age=0`
  );
}

function extractToken(req: Request): { token: string | null; viaCookieOnly: boolean } {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) {
      return { token: bearer, viaCookieOnly: false };
    }
  }

  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) {
    return { token: cookies[SESSION_COOKIE_NAME], viaCookieOnly: true };
  }

  return { token: null, viaCookieOnly: false };
}

function extractAdminToken(req: Request): { token: string | null; viaCookieOnly: boolean } {
  const adminHeader = req.headers['x-admin-authorization'];
  if (typeof adminHeader === 'string' && adminHeader.startsWith('Bearer ')) {
    const bearer = adminHeader.slice(7).trim();
    if (bearer) {
      return { token: bearer, viaCookieOnly: false };
    }
  }

  const cookies = parseCookies(req.headers.cookie);
  if (cookies[ADMIN_COOKIE_NAME]) {
    return { token: cookies[ADMIN_COOKIE_NAME], viaCookieOnly: true };
  }

  return { token: null, viaCookieOnly: false };
}

function verifyStateChangingOrigin(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'KaushalSetu') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (!origin || !host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const dbPath = path.resolve(process.cwd(), 'data', 'kaushalsetu-db.json');
  const store = createAuthStore(dbPath);
  const captcha = createCaptchaService();

  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { token, viaCookieOnly } = extractToken(req);
    if (viaCookieOnly && req.method !== 'GET' && !verifyStateChangingOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const session = store.getSessionData(token);
    if (!session.user || !token) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    req.authUser = session.user;
    req.authToken = token;
    next();
  };

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const { token, viaCookieOnly } = extractAdminToken(req);
    if (viaCookieOnly && req.method !== 'GET' && !verifyStateChangingOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const adminSession = store.getAdminSession(token);
    if (!adminSession.authenticated) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/jobs', (_req: Request, res: Response) => {
    res.json({ jobs: store.getJobs() });
  });

  app.get('/api/captcha', (_req: Request, res: Response) => {
    const challenge = captcha.issueChallenge();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({
      captchaId: challenge.captchaId,
      imageUrl: `/api/captcha/image/${encodeURIComponent(challenge.captchaId)}`,
      expiresAt: challenge.expiresAt,
    });
  });

  app.get('/api/captcha/image/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const svg = captcha.getChallengeSvg(id);
    if (!svg) {
      res.status(404).send('CAPTCHA expired');
      return;
    }
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.send(svg);
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const { token } = extractToken(req);
    const cookies = parseCookies(req.headers.cookie);
    const loggedOut = cookies[LOGGED_OUT_COOKIE_NAME] === '1';
    const session = store.getSessionData(token);
    const sessionExpired = Boolean(token) && !session.user;

    if (sessionExpired) {
      clearSessionCookies(req, res, true);
    }

    res.json({
      user: session.user,
      savedJobIds: session.savedJobIds,
      applications: session.applications,
      sessionExpiresAt: session.sessionExpiresAt,
      loggedOut: loggedOut || sessionExpired,
      sessionExpired,
    });
  });

  app.post('/api/auth/signup', (req: Request, res: Response, next: NextFunction) => {
    try {
      const captchaCheck = captcha.verifyChallenge(req.body?.captchaId, req.body?.captchaAnswer);
      if (!captchaCheck.valid) {
        res.status(400).json({ error: captchaCheck.error, captchaError: true });
        return;
      }
      const payload = store.signupUser(req.body || {});
      setSessionCookies(req, res, payload.token);
      res.status(201).json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response, next: NextFunction) => {
    try {
      const captchaCheck = captcha.verifyChallenge(req.body?.captchaId, req.body?.captchaAnswer);
      if (!captchaCheck.valid) {
        res.status(400).json({ error: captchaCheck.error, captchaError: true });
        return;
      }
      const { identifier, password } = req.body || {};
      const payload = store.loginUser(String(identifier || ''), String(password || ''));
      setSessionCookies(req, res, payload.token);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const { token } = extractToken(req);
    store.logoutSession(token);
    clearSessionCookies(req, res, true);
    res.json({ ok: true });
  });

  app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const updatedUser = store.updateProfile(req.authUser!.id, req.body || {});
      res.json({ user: updatedUser });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/skill-tests/start', requireAuth, (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attempt = store.startSkillTestAttempt(req.authUser!.id, String(req.body?.skill || ''));
      res.status(201).json(attempt);
    } catch (err) {
      next(err);
    }
  });

  app.post(
    '/api/skill-tests/:attemptId/submit',
    requireAuth,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        const attemptId = String(req.params.attemptId || '');
        const rawViolation = req.body?.violationReason;
        const violationReason =
          rawViolation === 'tab_switch' || rawViolation === 'window_blur' || rawViolation === 'timeout'
            ? rawViolation
            : null;
        const result = store.submitSkillTestAttempt(req.authUser!.id, attemptId, {
          answers: req.body?.answers,
          violationReason,
        });
        res.json(result);
      } catch (err) {
        next(err);
      }
    }
  );

  app.put('/api/saved-jobs/:jobId', requireAuth, (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const jobId = String(req.params.jobId || '');
      const result = store.toggleSavedJob(req.authUser!.id, jobId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/applications', requireAuth, (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = store.submitApplication(req.authUser!.id, req.body || {});
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/applications/:appId', requireAuth, (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const appId = String(req.params.appId || '');
      const applications = store.withdrawApplication(req.authUser!.id, appId);
      res.json({ applications });
    } catch (err) {
      next(err);
    }
  });

  // Admin Console Auth & Control Routes
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const { token } = extractAdminToken(req);
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const session = store.getAdminSession(token);
    if (token && !session.authenticated) {
      clearAdminSessionCookie(req, res);
    }
    res.json({
      authenticated: session.authenticated,
      expiresAt: session.expiresAt,
      envConfigured,
      setupRequired: !envConfigured && !store.hasClaimedAdminPasscode(),
    });
  });

  app.post('/api/admin/claim', (req: Request, res: Response, next: NextFunction) => {
    try {
      const captchaCheck = captcha.verifyChallenge(req.body?.captchaId, req.body?.captchaAnswer);
      if (!captchaCheck.valid) {
        res.status(400).json({ error: captchaCheck.error, captchaError: true });
        return;
      }
      const session = store.claimAdminPasscode(
        String(req.body?.passcode || ''),
        process.env.ADMIN_PASSCODE
      );
      setAdminSessionCookie(req, res, session.token);
      res.status(201).json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/login', (req: Request, res: Response, next: NextFunction) => {
    try {
      const captchaCheck = captcha.verifyChallenge(req.body?.captchaId, req.body?.captchaAnswer);
      if (!captchaCheck.valid) {
        res.status(400).json({ error: captchaCheck.error, captchaError: true });
        return;
      }
      const session = store.loginAdmin(
        String(req.body?.passcode || ''),
        process.env.ADMIN_PASSCODE
      );
      setAdminSessionCookie(req, res, session.token);
      res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const { token } = extractAdminToken(req);
    store.logoutAdminSession(token);
    clearAdminSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    res.json(store.getAdminOverview());
  });

  app.post('/api/admin/jobs', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const job = store.createJob(req.body || {});
      res.status(201).json({ job, jobs: store.getJobs() });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/jobs/:jobId', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const jobId = String(req.params.jobId || '');
      const job = store.updateJob(jobId, req.body || {});
      res.json({ job, jobs: store.getJobs() });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/jobs/:jobId', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const jobId = String(req.params.jobId || '');
      const jobs = store.deleteJob(jobId);
      res.json({ jobs });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/applications/:userId/:appId', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = String(req.params.userId || '');
      const appId = String(req.params.appId || '');
      const application = store.updateApplicationStatus(userId, appId, req.body?.status);
      res.json({ application });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/users/:userId', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = String(req.params.userId || '');
      const user = store.setCandidateSuspended(userId, Boolean(req.body?.suspended));
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/users/:userId', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = String(req.params.userId || '');
      store.deleteCandidate(userId);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // Server-Side Gemini AI Career Features
  const getOptionalAuthUser = (req: Request): UserProfile | undefined => {
    const { token } = extractToken(req);
    const session = store.getSessionData(token);
    return session.user || undefined;
  };

  app.post('/api/ai/career-coach', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = validateCareerCoachInput(req.body);
      const enriched = mergeUserContext(parsed, getOptionalAuthUser(req));
      const reply = await generateCareerCoachReply(enriched);
      res.json(reply);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/ai/mock-interview', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = validateMockInterviewInput(req.body);
      const authUser = getOptionalAuthUser(req);
      const enriched = authUser
        ? {
            ...parsed,
            state: parsed.state || authUser.state,
            district: parsed.district || authUser.district,
          }
        : parsed;
      const reply = await generateMockInterviewStep(enriched);
      res.json(reply);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/ai/cover-note', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = validateCoverNoteInput(req.body);
      const authUser = getOptionalAuthUser(req);
      const enriched = mergeUserContext(parsed, authUser);
      if (authUser && !enriched.candidateName) {
        enriched.candidateName = authUser.name;
      }
      const reply = await generateTailoredCoverNote(enriched);
      res.json(reply);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/ai/roadmap', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = validateRoadmapInput(req.body);
      const authUser = getOptionalAuthUser(req);
      const enriched = authUser
        ? {
            ...parsed,
            state: parsed.state || authUser.state,
            district: parsed.district || authUser.district,
            acquiredSkills:
              parsed.acquiredSkills && parsed.acquiredSkills.length > 0
                ? parsed.acquiredSkills
                : authUser.skills,
          }
        : parsed;
      const reply = await generateBridgeRoadmap(enriched);
      res.json(reply);
    } catch (err) {
      next(err);
    }
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof StoreError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`KaushalSetu AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

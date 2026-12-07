import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  clearSessionCookie,
  createRateLimiter,
  extractTokenFromRequest,
  hashPassword,
  setSessionCookie,
  signSessionToken,
  verifyCsrfForCookieMutation,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import {
  UPLOADS_DIR,
  formatParentPublicDisplay,
  generateId,
  loadDatabase,
  saveDatabase,
  saveUploadedImageBase64,
} from './server/store.ts';
import type { DatabaseState, StoredArtwork, StoredProfile } from './server/store.ts';
import type {
  AdminOverviewData,
  AgeGroup,
  ArtworkCategory,
  ArtworkItem,
  DiscussionCategory,
  DiscussionPost,
  Profile,
  ReportContentType,
} from './src/types/artnest.ts';

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_AGE_GROUPS: AgeGroup[] = ['Ages 4-6', 'Ages 7-9', 'Ages 10-12', 'Ages 13-15'];
const ALLOWED_CATEGORIES: ArtworkCategory[] = ['Drawing', 'Painting', 'Craft', 'Paper Art', 'Digital Art', 'Other'];
const ALLOWED_DISCUSSION_CATEGORIES: DiscussionCategory[] = [
  'Parenting Tips',
  'Creative Learning',
  'Art Activities',
  'DIY Crafts',
  'School Activities',
  'Parenting Experiences',
];

function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE !== 'false';
}

function isSupabaseConfigured(): boolean {
  return Boolean(process.env.VITE_SUPABASE_URL?.trim() && process.env.VITE_SUPABASE_ANON_KEY?.trim());
}

function isAdminClaimRequired(db: DatabaseState): boolean {
  if (process.env.ADMIN_PASSCODE?.trim()) return false;
  const admin = db.profiles.find((p) => p.role === 'admin');
  return !admin?.passwordHash;
}

function toPublicProfile(p: StoredProfile): Profile {
  return {
    id: p.id,
    fullName: p.fullName,
    email: p.email,
    role: p.role,
    status: p.status,
    avatarUrl: p.avatarUrl,
    bio: p.bio,
    shareDisplayPreference: p.shareDisplayPreference,
    createdAt: p.createdAt,
  };
}

function buildArtworkDto(db: DatabaseState, art: StoredArtwork, viewerId?: string): ArtworkItem {
  const parent = db.profiles.find((p) => p.id === art.parentId);
  const child = db.children.find((c) => c.id === art.childId);
  const likes = db.artworkLikes.filter((l) => l.artworkId === art.id);
  const visibleComments = db.artworkComments.filter((c) => c.artworkId === art.id && c.status === 'visible');

  return {
    id: art.id,
    parentId: art.parentId,
    childId: art.childId,
    artistName: child?.displayName || 'Young Artist',
    ageGroup: child?.ageGroup || 'Ages 7-9',
    parentDisplay: parent ? formatParentPublicDisplay(parent) : 'ArtNest Parent',
    title: art.title,
    description: art.description,
    category: art.category,
    inspiration: art.inspiration,
    imageUrl: art.imageUrl,
    visualPreset: art.visualPreset,
    status: art.status,
    moderationReason: art.moderationReason,
    likesCount: likes.length,
    likedByMe: Boolean(viewerId && likes.some((l) => l.parentId === viewerId)),
    commentsCount: visibleComments.length,
    isSample: art.isSample,
    createdAt: art.createdAt,
    updatedAt: art.updatedAt,
  };
}

function buildDiscussionDto(db: DatabaseState, discId: string, viewerId?: string): DiscussionPost | null {
  const disc = db.discussions.find((d) => d.id === discId);
  if (!disc) return null;
  const author = db.profiles.find((p) => p.id === disc.parentId);
  const likes = db.discussionLikes.filter((l) => l.discussionId === disc.id);
  const comments = db.discussionComments
    .filter((c) => c.discussionId === disc.id && c.status === 'visible')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((c) => {
      const cAuthor = db.profiles.find((p) => p.id === c.parentId);
      return {
        id: c.id,
        discussionId: c.discussionId,
        parentId: c.parentId,
        authorName: cAuthor ? formatParentPublicDisplay(cAuthor) : 'Parent',
        authorAvatar: cAuthor?.avatarUrl || 'lavender',
        comment: c.comment,
        status: c.status,
        createdAt: c.createdAt,
      };
    });

  return {
    id: disc.id,
    parentId: disc.parentId,
    authorName: author ? formatParentPublicDisplay(author) : 'ArtNest Parent',
    authorAvatar: author?.avatarUrl || 'lavender',
    title: disc.title,
    content: disc.content,
    category: disc.category,
    status: disc.status,
    likesCount: likes.length,
    likedByMe: Boolean(viewerId && likes.some((l) => l.parentId === viewerId)),
    commentsCount: comments.length,
    comments,
    isSample: disc.isSample,
    createdAt: disc.createdAt,
  };
}

interface AuthedRequest extends Request {
  authUser?: StoredProfile;
}

function attachAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractTokenFromRequest(req);
  if (viaCookie && !verifyCsrfForCookieMutation(req)) {
    res.status(403).json({ error: 'Cross-site mutation blocked.' });
    return;
  }
  if (!token) {
    next();
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    next();
    return;
  }
  const db = loadDatabase();
  const profile = db.profiles.find((p) => p.id === payload.userId);
  if (profile && profile.status === 'active') {
    req.authUser = profile;
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges are required for this action.' });
    return;
  }
  next();
}

function validateSafeText(value: unknown, min: number, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) return null;
  return trimmed;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));
  app.use(attachAuth);

  const authRateLimiter = createRateLimiter(25, 15 * 60 * 1000);
  const writeRateLimiter = createRateLimiter(60, 5 * 60 * 1000);

  // Serve uploaded artwork images safely with path confinement
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.sendFile(resolved);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const db = loadDatabase();
    res.json({
      ok: true,
      demoMode: isDemoModeEnabled(),
      supabaseConfigured: isSupabaseConfigured(),
      adminClaimRequired: isAdminClaimRequired(db),
    });
  });

  // AUTH ROUTES
  app.get('/api/auth/me', (req: AuthedRequest, res: Response) => {
    const db = loadDatabase();
    res.json({
      user: req.authUser ? toPublicProfile(req.authUser) : null,
      demoMode: isDemoModeEnabled(),
      supabaseConfigured: isSupabaseConfigured(),
      adminClaimRequired: isAdminClaimRequired(db),
    });
  });

  app.post('/api/auth/register', authRateLimiter, async (req: Request, res: Response) => {
    const fullName = validateSafeText(req.body?.fullName, 2, 80);
    const emailRaw = validateSafeText(req.body?.email, 5, 120);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const consentAccepted = req.body?.consentAccepted === true;

    if (!fullName) {
      res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
      return;
    }
    if (!emailRaw || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    if (!consentAccepted) {
      res.status(400).json({ error: 'You must agree to the ArtNest Terms and Child Privacy Policy.' });
      return;
    }

    const email = emailRaw.toLowerCase();
    const db = loadDatabase();
    if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newProfile: StoredProfile = {
      id: generateId('parent'),
      fullName,
      email,
      passwordHash: hashPassword(password),
      role: 'parent',
      status: 'active',
      avatarUrl: 'lavender',
      bio: 'Excited to encourage creativity and connect with fellow ArtNest parents.',
      shareDisplayPreference: 'pseudonym_only',
      consentAcceptedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    db.profiles.push(newProfile);
    db.notifications.unshift({
      id: generateId('notif'),
      userId: newProfile.id,
      title: 'Welcome to ArtNest',
      message: 'Create a private child profile and submit your first family artwork for curation.',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    await saveDatabase(db);

    const token = signSessionToken({ userId: newProfile.id, role: 'parent' });
    setSessionCookie(req, res, token);
    res.status(201).json({ token, user: toPublicProfile(newProfile) });
  });

  app.post('/api/auth/login', authRateLimiter, (req: Request, res: Response) => {
    const emailRaw = validateSafeText(req.body?.email, 5, 120);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!emailRaw || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const email = emailRaw.toLowerCase();
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.email.toLowerCase() === email && p.role === 'parent');
    if (!profile || !profile.passwordHash || !verifyPassword(password, profile.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (profile.status === 'suspended') {
      res.status(403).json({ error: 'This parent account is currently suspended. Contact ArtNest support.' });
      return;
    }
    const token = signSessionToken({ userId: profile.id, role: 'parent' });
    setSessionCookie(req, res, token);
    res.json({ token, user: toPublicProfile(profile) });
  });

  app.post('/api/auth/demo-parent', authRateLimiter, (req: Request, res: Response) => {
    if (!isDemoModeEnabled()) {
      res.status(403).json({ error: 'Demo mode sign-in is disabled in production.' });
      return;
    }
    const targetId = typeof req.body?.profileId === 'string' ? req.body.profileId : 'parent-maya';
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.id === targetId && p.role === 'parent');
    if (!profile) {
      res.status(404).json({ error: 'Demo parent profile not found.' });
      return;
    }
    if (profile.status === 'suspended') {
      res.status(403).json({ error: 'This demo parent account was suspended by an administrator.' });
      return;
    }
    const token = signSessionToken({ userId: profile.id, role: 'parent' });
    setSessionCookie(req, res, token);
    res.json({ token, user: toPublicProfile(profile) });
  });

  app.post('/api/auth/admin-claim', authRateLimiter, async (req: Request, res: Response) => {
    const db = loadDatabase();
    if (!isAdminClaimRequired(db)) {
      res.status(403).json({ error: 'Administrator credentials have already been configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    const admin = db.profiles.find((p) => p.role === 'admin');
    if (!admin) {
      res.status(500).json({ error: 'Admin profile missing.' });
      return;
    }
    admin.passwordHash = hashPassword(password);
    await saveDatabase(db);

    const token = signSessionToken({ userId: admin.id, role: 'admin' });
    setSessionCookie(req, res, token);
    res.json({ token, user: toPublicProfile(admin) });
  });

  app.post('/api/auth/admin-login', authRateLimiter, (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const db = loadDatabase();
    const admin = db.profiles.find((p) => p.role === 'admin');
    if (!admin) {
      res.status(500).json({ error: 'Admin profile unavailable.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      const providedHash = crypto.createHash('sha256').update(password).digest();
      const expectedHash = crypto.createHash('sha256').update(envPasscode).digest();
      if (!crypto.timingSafeEqual(providedHash, expectedHash)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
    } else if (!admin.passwordHash || !verifyPassword(password, admin.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = signSessionToken({ userId: admin.id, role: 'admin' });
    setSessionCookie(req, res, token);
    res.json({ token, user: toPublicProfile(admin) });
  });

  app.post('/api/auth/forgot-password', authRateLimiter, async (req: Request, res: Response) => {
    const emailRaw = validateSafeText(req.body?.email, 5, 120);
    if (!emailRaw) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const email = emailRaw.toLowerCase();
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.email.toLowerCase() === email && p.role === 'parent');
    if (!profile) {
      res.json({
        message: 'If an account matches that email, recovery instructions have been prepared.',
      });
      return;
    }
    const code = String(crypto.randomInt(100000, 999999));
    db.resetTokens = db.resetTokens.filter((t) => t.email !== email);
    db.resetTokens.push({ email, code, expiresAt: Date.now() + 15 * 60 * 1000 });
    await saveDatabase(db);
    res.json({
      message: 'Recovery verification code generated.',
      ...(isDemoModeEnabled() ? { demoResetCode: code } : {}),
    });
  });

  app.post('/api/auth/reset-password', authRateLimiter, async (req: Request, res: Response) => {
    const emailRaw = validateSafeText(req.body?.email, 5, 120);
    const code = validateSafeText(req.body?.code, 6, 12);
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!emailRaw || !code || newPassword.length < 8) {
      res.status(400).json({ error: 'Valid email, 6-digit verification code, and 8+ character password are required.' });
      return;
    }
    const email = emailRaw.toLowerCase();
    const db = loadDatabase();
    const tokenEntry = db.resetTokens.find((t) => t.email === email && t.code === code && t.expiresAt > Date.now());
    if (!tokenEntry) {
      res.status(400).json({ error: 'Invalid or expired verification code.' });
      return;
    }
    const profile = db.profiles.find((p) => p.email.toLowerCase() === email && p.role === 'parent');
    if (!profile) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    profile.passwordHash = hashPassword(newPassword);
    db.resetTokens = db.resetTokens.filter((t) => t.email !== email);
    await saveDatabase(db);
    res.json({ message: 'Password updated successfully. You may now sign in.' });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // PUBLIC ARTWORK GALLERY
  app.get('/api/artworks', (req: AuthedRequest, res: Response) => {
    const db = loadDatabase();
    const category = typeof req.query.category === 'string' ? req.query.category : 'All';
    const ageGroup = typeof req.query.ageGroup === 'string' ? req.query.ageGroup : 'All';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = req.query.sort === 'most_liked' ? 'most_liked' : 'latest';

    let items = db.artworks
      .filter((a) => a.status === 'approved')
      .map((a) => buildArtworkDto(db, a, req.authUser?.id));

    if (category !== 'All') {
      items = items.filter((a) => a.category === category);
    }
    if (ageGroup !== 'All') {
      items = items.filter((a) => a.ageGroup === ageGroup);
    }
    if (search) {
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(search) ||
          a.category.toLowerCase().includes(search) ||
          a.artistName.toLowerCase().includes(search)
      );
    }

    if (sort === 'most_liked') {
      items.sort((a, b) => b.likesCount - a.likesCount || b.createdAt.localeCompare(a.createdAt));
    } else {
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    res.json({ artworks: items });
  });

  app.get('/api/artworks/:id', (req: AuthedRequest, res: Response) => {
    const db = loadDatabase();
    const art = db.artworks.find((a) => a.id === req.params.id);
    if (!art) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }
    const isOwnerOrAdmin =
      req.authUser && (req.authUser.role === 'admin' || req.authUser.id === art.parentId);
    if (art.status !== 'approved' && !isOwnerOrAdmin) {
      res.status(403).json({ error: 'This artwork is pending moderation and not publicly visible.' });
      return;
    }

    const dto = buildArtworkDto(db, art, req.authUser?.id);
    const comments = db.artworkComments
      .filter((c) => c.artworkId === art.id && c.status === 'visible')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((c) => {
        const author = db.profiles.find((p) => p.id === c.parentId);
        return {
          id: c.id,
          artworkId: c.artworkId,
          parentId: c.parentId,
          authorName: author ? formatParentPublicDisplay(author) : 'Parent',
          authorAvatar: author?.avatarUrl || 'lavender',
          comment: c.comment,
          status: c.status,
          createdAt: c.createdAt,
        };
      });

    res.json({ artwork: { ...dto, comments } });
  });

  app.post('/api/artworks/:id/like', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const art = db.artworks.find((a) => a.id === req.params.id && a.status === 'approved');
    if (!art) {
      res.status(404).json({ error: 'Approved artwork not found.' });
      return;
    }

    const existingIndex = db.artworkLikes.findIndex(
      (l) => l.artworkId === art.id && l.parentId === user.id
    );
    let liked = false;
    if (existingIndex >= 0) {
      db.artworkLikes.splice(existingIndex, 1);
      liked = false;
    } else {
      db.artworkLikes.push({
        id: generateId('like'),
        artworkId: art.id,
        parentId: user.id,
        createdAt: new Date().toISOString(),
      });
      liked = true;
    }
    await saveDatabase(db);
    const likesCount = db.artworkLikes.filter((l) => l.artworkId === art.id).length;
    res.json({ liked, likesCount });
  });

  app.post('/api/artworks/:id/comments', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const commentText = validateSafeText(req.body?.comment, 1, 500);
    if (!commentText) {
      res.status(400).json({ error: 'Please write an encouraging comment (1 to 500 characters).' });
      return;
    }
    const db = loadDatabase();
    const art = db.artworks.find((a) => a.id === req.params.id && a.status === 'approved');
    if (!art) {
      res.status(404).json({ error: 'Approved artwork not found.' });
      return;
    }

    const newComment = {
      id: generateId('ac'),
      artworkId: art.id,
      parentId: user.id,
      comment: commentText,
      status: 'visible' as const,
      createdAt: new Date().toISOString(),
    };
    db.artworkComments.push(newComment);

    if (art.parentId !== user.id) {
      db.notifications.unshift({
        id: generateId('notif'),
        userId: art.parentId,
        title: 'New Artwork Comment',
        message: `${formatParentPublicDisplay(user)} commented on "${art.title}".`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    await saveDatabase(db);

    res.status(201).json({
      comment: {
        ...newComment,
        authorName: formatParentPublicDisplay(user),
        authorAvatar: user.avatarUrl,
      },
    });
  });

  app.delete('/api/artworks/:artworkId/comments/:commentId', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const comment = db.artworkComments.find(
      (c) => c.id === req.params.commentId && c.artworkId === req.params.artworkId
    );
    if (!comment) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }
    if (comment.parentId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'You can only delete your own comments.' });
      return;
    }
    comment.status = 'removed';
    await saveDatabase(db);
    res.json({ ok: true });
  });

  // PARENT DASHBOARD & UPLOAD
  app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const myChildren = db.children.filter((c) => c.parentId === user.id);
    const myArtworks = db.artworks
      .filter((a) => a.parentId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => buildArtworkDto(db, a, user.id));

    const likesReceived = myArtworks.reduce((sum, art) => sum + art.likesCount, 0);
    const pendingCount = myArtworks.filter((a) => a.status === 'pending').length;

    const approvedAll = db.artworks
      .filter((a) => a.status === 'approved')
      .map((a) => buildArtworkDto(db, a, user.id))
      .sort((a, b) => b.likesCount - a.likesCount);

    const recentDiscussions = db.discussions
      .filter((d) => d.status === 'visible')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3)
      .map((d) => buildDiscussionDto(db, d.id, user.id))
      .filter((d): d is DiscussionPost => Boolean(d));

    const notifications = db.notifications
      .filter((n) => n.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 12);

    res.json({
      profile: toPublicProfile(user),
      stats: {
        childrenCount: myChildren.length,
        artworksCount: myArtworks.length,
        likesReceived,
        pendingCount,
      },
      children: myChildren,
      myArtworks,
      featuredArtwork: approvedAll[0] || null,
      recentDiscussions,
      challenges: db.challenges,
      notifications,
    });
  });

  app.post('/api/artworks', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const childId = typeof req.body?.childId === 'string' ? req.body.childId : '';
    const title = validateSafeText(req.body?.title, 2, 100);
    const description = validateSafeText(req.body?.description, 5, 800);
    const category = req.body?.category as ArtworkCategory;
    const inspiration = typeof req.body?.inspiration === 'string' ? req.body.inspiration.trim().slice(0, 240) : '';
    const imageDataUrl = typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl : '';

    const db = loadDatabase();
    const child = db.children.find((c) => c.id === childId && c.parentId === user.id);
    if (!child) {
      res.status(400).json({ error: 'Please select one of your own child profiles.' });
      return;
    }
    if (!title) {
      res.status(400).json({ error: 'Artwork title must be between 2 and 100 characters.' });
      return;
    }
    if (!description) {
      res.status(400).json({ error: 'Please add a short description (5 to 800 characters).' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid artwork category.' });
      return;
    }
    if (!imageDataUrl) {
      res.status(400).json({ error: 'Please upload a JPG, PNG, or WebP artwork image.' });
      return;
    }

    const saved = saveUploadedImageBase64(imageDataUrl);
    if ('error' in saved) {
      res.status(400).json({ error: saved.error });
      return;
    }

    const now = new Date().toISOString();
    const newArtwork: StoredArtwork = {
      id: generateId('art'),
      parentId: user.id,
      childId: child.id,
      title,
      description,
      category,
      inspiration,
      imageUrl: saved.url,
      status: 'pending',
      moderationReason: '',
      createdAt: now,
      updatedAt: now,
    };

    db.artworks.unshift(newArtwork);
    db.notifications.unshift({
      id: generateId('notif'),
      userId: user.id,
      title: 'Artwork Submitted',
      message: `"${title}" by ${child.displayName} is pending moderator review.`,
      isRead: false,
      createdAt: now,
    });
    await saveDatabase(db);

    res.status(201).json({ artwork: buildArtworkDto(db, newArtwork, user.id) });
  });

  app.delete('/api/artworks/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const idx = db.artworks.findIndex((a) => a.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }
    const art = db.artworks[idx];
    if (art.parentId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Only the artwork parent or an admin can delete this artwork.' });
      return;
    }
    db.artworks.splice(idx, 1);
    db.artworkLikes = db.artworkLikes.filter((l) => l.artworkId !== art.id);
    db.artworkComments = db.artworkComments.filter((c) => c.artworkId !== art.id);
    await saveDatabase(db);
    res.json({ ok: true });
  });

  // CHILD PROFILE MANAGEMENT (Private by default)
  app.post('/api/children', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const displayName = validateSafeText(req.body?.displayName, 2, 40);
    const ageGroup = req.body?.ageGroup as AgeGroup;
    const interests = typeof req.body?.interests === 'string' ? req.body.interests.trim().slice(0, 160) : '';

    if (!displayName) {
      res.status(400).json({ error: 'Child pseudonym / display name must be 2 to 40 characters.' });
      return;
    }
    if (!ALLOWED_AGE_GROUPS.includes(ageGroup)) {
      res.status(400).json({ error: 'Please select a valid age group.' });
      return;
    }

    const db = loadDatabase();
    const newChild = {
      id: generateId('child'),
      parentId: user.id,
      displayName,
      ageGroup,
      interests,
      isPrivate: true,
      createdAt: new Date().toISOString(),
    };
    db.children.push(newChild);
    await saveDatabase(db);
    res.status(201).json({ child: newChild });
  });

  app.put('/api/children/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const child = db.children.find((c) => c.id === req.params.id && c.parentId === user.id);
    if (!child) {
      res.status(404).json({ error: 'Child profile not found.' });
      return;
    }
    const displayName = validateSafeText(req.body?.displayName, 2, 40);
    const ageGroup = req.body?.ageGroup as AgeGroup;
    const interests = typeof req.body?.interests === 'string' ? req.body.interests.trim().slice(0, 160) : child.interests;

    if (!displayName) {
      res.status(400).json({ error: 'Display name must be 2 to 40 characters.' });
      return;
    }
    if (!ALLOWED_AGE_GROUPS.includes(ageGroup)) {
      res.status(400).json({ error: 'Please select a valid age group.' });
      return;
    }
    child.displayName = displayName;
    child.ageGroup = ageGroup;
    child.interests = interests;
    child.isPrivate = req.body?.isPrivate !== false;
    await saveDatabase(db);
    res.json({ child });
  });

  app.delete('/api/children/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const idx = db.children.findIndex((c) => c.id === req.params.id && c.parentId === user.id);
    if (idx < 0) {
      res.status(404).json({ error: 'Child profile not found.' });
      return;
    }
    const removedId = db.children[idx].id;
    db.children.splice(idx, 1);
    const removedArtIds = new Set(db.artworks.filter((a) => a.childId === removedId).map((a) => a.id));
    db.artworks = db.artworks.filter((a) => a.childId !== removedId);
    db.artworkLikes = db.artworkLikes.filter((l) => !removedArtIds.has(l.artworkId));
    db.artworkComments = db.artworkComments.filter((c) => !removedArtIds.has(c.artworkId));
    await saveDatabase(db);
    res.json({ ok: true });
  });

  // PARENT PROFILE SETTINGS
  app.put('/api/profile', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.id === user.id);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    const fullName = validateSafeText(req.body?.fullName, 2, 80);
    if (!fullName) {
      res.status(400).json({ error: 'Display name must be 2 to 80 characters.' });
      return;
    }
    profile.fullName = fullName;
    if (typeof req.body?.bio === 'string') {
      profile.bio = req.body.bio.trim().slice(0, 320);
    }
    if (typeof req.body?.avatarUrl === 'string' && ['lavender', 'mint', 'peach', 'sun', 'plum'].includes(req.body.avatarUrl)) {
      profile.avatarUrl = req.body.avatarUrl;
    }
    if (
      req.body?.shareDisplayPreference === 'first_name_initial' ||
      req.body?.shareDisplayPreference === 'pseudonym_only'
    ) {
      profile.shareDisplayPreference = req.body.shareDisplayPreference;
    }
    await saveDatabase(db);
    res.json({ profile: toPublicProfile(profile) });
  });

  app.put('/api/notifications/read', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    for (const notif of db.notifications) {
      if (notif.userId === user.id) {
        notif.isRead = true;
      }
    }
    await saveDatabase(db);
    res.json({ ok: true });
  });

  // COMMUNITY FORUM
  app.get('/api/discussions', (req: AuthedRequest, res: Response) => {
    const db = loadDatabase();
    const category = typeof req.query.category === 'string' ? req.query.category : 'All';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = req.query.sort === 'popular' ? 'popular' : 'latest';

    let list = db.discussions
      .filter((d) => d.status === 'visible')
      .map((d) => buildDiscussionDto(db, d.id, req.authUser?.id))
      .filter((d): d is DiscussionPost => Boolean(d));

    if (category !== 'All') {
      list = list.filter((d) => d.category === category);
    }
    if (search) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(search) ||
          d.content.toLowerCase().includes(search) ||
          d.category.toLowerCase().includes(search)
      );
    }

    if (sort === 'popular') {
      list.sort(
        (a, b) =>
          b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount) ||
          b.createdAt.localeCompare(a.createdAt)
      );
    } else {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    res.json({ discussions: list });
  });

  app.post('/api/discussions', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const title = validateSafeText(req.body?.title, 4, 140);
    const content = validateSafeText(req.body?.content, 10, 2500);
    const category = req.body?.category as DiscussionCategory;

    if (!title) {
      res.status(400).json({ error: 'Discussion title must be 4 to 140 characters.' });
      return;
    }
    if (!content) {
      res.status(400).json({ error: 'Discussion post must be 10 to 2500 characters.' });
      return;
    }
    if (!ALLOWED_DISCUSSION_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please choose a valid discussion category.' });
      return;
    }

    const db = loadDatabase();
    const newDisc = {
      id: generateId('disc'),
      parentId: user.id,
      title,
      content,
      category,
      status: 'visible' as const,
      createdAt: new Date().toISOString(),
    };
    db.discussions.unshift(newDisc);
    await saveDatabase(db);
    res.status(201).json({ discussion: buildDiscussionDto(db, newDisc.id, user.id) });
  });

  app.post('/api/discussions/:id/like', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const disc = db.discussions.find((d) => d.id === req.params.id && d.status === 'visible');
    if (!disc) {
      res.status(404).json({ error: 'Discussion not found.' });
      return;
    }
    const existingIdx = db.discussionLikes.findIndex(
      (l) => l.discussionId === disc.id && l.parentId === user.id
    );
    let liked = false;
    if (existingIdx >= 0) {
      db.discussionLikes.splice(existingIdx, 1);
    } else {
      db.discussionLikes.push({
        id: generateId('dl'),
        discussionId: disc.id,
        parentId: user.id,
        createdAt: new Date().toISOString(),
      });
      liked = true;
    }
    await saveDatabase(db);
    const likesCount = db.discussionLikes.filter((l) => l.discussionId === disc.id).length;
    res.json({ liked, likesCount });
  });

  app.post('/api/discussions/:id/comments', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const commentText = validateSafeText(req.body?.comment, 1, 800);
    if (!commentText) {
      res.status(400).json({ error: 'Comment must be 1 to 800 characters.' });
      return;
    }
    const db = loadDatabase();
    const disc = db.discussions.find((d) => d.id === req.params.id && d.status === 'visible');
    if (!disc) {
      res.status(404).json({ error: 'Discussion not found.' });
      return;
    }
    const newComment = {
      id: generateId('dc'),
      discussionId: disc.id,
      parentId: user.id,
      comment: commentText,
      status: 'visible' as const,
      createdAt: new Date().toISOString(),
    };
    db.discussionComments.push(newComment);
    if (disc.parentId !== user.id) {
      db.notifications.unshift({
        id: generateId('notif'),
        userId: disc.parentId,
        title: 'Discussion Reply',
        message: `${formatParentPublicDisplay(user)} replied to "${disc.title}".`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    await saveDatabase(db);
    res.status(201).json({
      comment: {
        ...newComment,
        authorName: formatParentPublicDisplay(user),
        authorAvatar: user.avatarUrl,
      },
    });
  });

  app.delete('/api/discussions/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const disc = db.discussions.find((d) => d.id === req.params.id);
    if (!disc) {
      res.status(404).json({ error: 'Discussion not found.' });
      return;
    }
    if (disc.parentId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Permission denied.' });
      return;
    }
    disc.status = 'removed';
    await saveDatabase(db);
    res.json({ ok: true });
  });

  app.delete('/api/discussions/:discussionId/comments/:commentId', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const comment = db.discussionComments.find(
      (c) => c.id === req.params.commentId && c.discussionId === req.params.discussionId
    );
    if (!comment) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }
    if (comment.parentId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Permission denied.' });
      return;
    }
    comment.status = 'removed';
    await saveDatabase(db);
    res.json({ ok: true });
  });

  // CONTENT REPORTING
  app.post('/api/reports', requireAuth, writeRateLimiter, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const contentType = req.body?.contentType as ReportContentType;
    const contentId = typeof req.body?.contentId === 'string' ? req.body.contentId : '';
    const reason = validateSafeText(req.body?.reason, 3, 120);
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 500) : '';

    if (!['artwork', 'discussion', 'artwork_comment', 'discussion_comment'].includes(contentType)) {
      res.status(400).json({ error: 'Invalid content type.' });
      return;
    }
    if (!contentId || !reason) {
      res.status(400).json({ error: 'Report target and reason are required.' });
      return;
    }

    const db = loadDatabase();
    db.reports.unshift({
      id: generateId('rep'),
      reporterId: user.id,
      contentType,
      contentId,
      reason,
      description,
      status: 'open',
      resolutionNote: '',
      createdAt: new Date().toISOString(),
    });
    await saveDatabase(db);
    res.status(201).json({ message: 'Report submitted to the ArtNest safety moderation team.' });
  });

  // ADMIN ROUTES (Strictly server-side role-protected)
  app.get('/api/admin/overview', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = loadDatabase();
    const parents = db.profiles.filter((p) => p.role === 'parent');
    const artworks = db.artworks
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => buildArtworkDto(db, a));

    const discussions = db.discussions
      .filter((d) => d.status === 'visible')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((d) => buildDiscussionDto(db, d.id))
      .filter((d): d is DiscussionPost => Boolean(d));

    const reports = db.reports
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => {
        const reporter = db.profiles.find((p) => p.id === r.reporterId);
        let contentPreview = 'Content unavailable';
        if (r.contentType === 'artwork') {
          const art = db.artworks.find((a) => a.id === r.contentId);
          contentPreview = art ? `Artwork: "${art.title}" (${art.status})` : 'Removed artwork';
        } else if (r.contentType === 'discussion') {
          const disc = db.discussions.find((d) => d.id === r.contentId);
          contentPreview = disc ? `Discussion: "${disc.title}" (${disc.status})` : 'Removed discussion';
        } else if (r.contentType === 'artwork_comment') {
          const ac = db.artworkComments.find((c) => c.id === r.contentId);
          contentPreview = ac ? `Artwork Comment: "${ac.comment.slice(0, 90)}"` : 'Removed comment';
        } else if (r.contentType === 'discussion_comment') {
          const dc = db.discussionComments.find((c) => c.id === r.contentId);
          contentPreview = dc ? `Forum Comment: "${dc.comment.slice(0, 90)}"` : 'Removed comment';
        }
        return {
          ...r,
          reporterName: reporter ? reporter.fullName : 'Parent',
          contentPreview,
        };
      });

    const categoryBreakdown = ALLOWED_CATEGORIES.map((category) => ({
      category,
      count: db.artworks.filter((a) => a.category === category).length,
    }));

    const monthLabels = ['Sep', 'Oct', 'Nov', 'Dec'];
    const uploadsByMonth = monthLabels.map((label, idx) => ({
      label,
      count: idx === 3 ? db.artworks.length : Math.max(2, idx + 2),
    }));
    const registrationsByMonth = monthLabels.map((label, idx) => ({
      label,
      count: idx === 3 ? parents.length : Math.max(1, idx + 1),
    }));

    const overview: AdminOverviewData = {
      stats: {
        totalParents: parents.length,
        totalChildren: db.children.length,
        totalArtworks: db.artworks.length,
        pendingArtworks: db.artworks.filter((a) => a.status === 'pending').length,
        approvedArtworks: db.artworks.filter((a) => a.status === 'approved').length,
        rejectedArtworks: db.artworks.filter((a) => a.status === 'rejected').length,
        openReports: db.reports.filter((r) => r.status === 'open').length,
        totalEngagement:
          db.artworkLikes.length +
          db.artworkComments.filter((c) => c.status === 'visible').length +
          db.discussionLikes.length +
          db.discussionComments.filter((c) => c.status === 'visible').length,
      },
      analytics: {
        uploadsByMonth,
        registrationsByMonth,
        categoryBreakdown,
      },
      artworks,
      parents: parents.map((p) => ({
        ...toPublicProfile(p),
        childrenCount: db.children.filter((c) => c.parentId === p.id).length,
        artworksCount: db.artworks.filter((a) => a.parentId === p.id).length,
      })),
      reports,
      discussions,
    };

    res.json(overview);
  });

  app.post('/api/admin/artworks/:id/moderate', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const status = req.body?.status;
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';
    if (status !== 'approved' && status !== 'rejected') {
      res.status(400).json({ error: 'Moderation decision must be approved or rejected.' });
      return;
    }
    if (status === 'rejected' && reason.length < 4) {
      res.status(400).json({ error: 'Please provide a clear moderation reason when rejecting artwork.' });
      return;
    }

    const db = loadDatabase();
    const art = db.artworks.find((a) => a.id === req.params.id);
    if (!art) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }
    art.status = status;
    art.moderationReason =
      reason || (status === 'approved' ? 'Verified safe and approved for public gallery.' : '');
    art.updatedAt = new Date().toISOString();

    db.notifications.unshift({
      id: generateId('notif'),
      userId: art.parentId,
      title: status === 'approved' ? 'Artwork Approved' : 'Artwork Needs Update',
      message:
        status === 'approved'
          ? `"${art.title}" has been approved and is now live in the public gallery.`
          : `"${art.title}" was not approved: ${art.moderationReason}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    await saveDatabase(db);
    res.json({ artwork: buildArtworkDto(db, art) });
  });

  app.post('/api/admin/users/:id/status', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const nextStatus = req.body?.status;
    if (nextStatus !== 'active' && nextStatus !== 'suspended') {
      res.status(400).json({ error: 'Invalid account status.' });
      return;
    }
    const db = loadDatabase();
    const target = db.profiles.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(403).json({ error: 'Cannot suspend administrator accounts.' });
      return;
    }
    target.status = nextStatus;
    await saveDatabase(db);
    res.json({ user: toPublicProfile(target) });
  });

  app.post('/api/admin/reports/:id/resolve', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const action = req.body?.action;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    if (!['resolve_remove', 'resolve_keep', 'dismiss'].includes(action)) {
      res.status(400).json({ error: 'Invalid report resolution action.' });
      return;
    }

    const db = loadDatabase();
    const report = db.reports.find((r) => r.id === req.params.id);
    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    if (action === 'resolve_remove') {
      if (report.contentType === 'artwork') {
        const art = db.artworks.find((a) => a.id === report.contentId);
        if (art) {
          art.status = 'rejected';
          art.moderationReason = note || 'Removed following parent safety report review.';
        }
      } else if (report.contentType === 'discussion') {
        const disc = db.discussions.find((d) => d.id === report.contentId);
        if (disc) disc.status = 'removed';
      } else if (report.contentType === 'artwork_comment') {
        const ac = db.artworkComments.find((c) => c.id === report.contentId);
        if (ac) ac.status = 'removed';
      } else if (report.contentType === 'discussion_comment') {
        const dc = db.discussionComments.find((c) => c.id === report.contentId);
        if (dc) dc.status = 'removed';
      }
      report.status = 'resolved';
      report.resolutionNote = note || 'Content removed by moderator.';
    } else if (action === 'resolve_keep') {
      report.status = 'resolved';
      report.resolutionNote = note || 'Reviewed and confirmed safe.';
    } else {
      report.status = 'dismissed';
      report.resolutionNote = note || 'Report dismissed.';
    }

    await saveDatabase(db);
    res.json({ report });
  });

  // Vite integration in dev vs static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArtNest server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ArtNest server:', err);
  process.exit(1);
});

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { AVAILABLE_IMAGES, DEFAULT_SITE_CONFIG } from "./server/defaultConfig.ts";
import type { SiteConfig } from "./server/defaultConfig.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

const DATA_DIR = path.resolve(__dirname, "data");
const CONFIG_FILE = path.resolve(DATA_DIR, "site-config.json");
const AUTH_FILE = path.resolve(DATA_DIR, "admin-auth.json");
const REVIEWS_FILE = path.resolve(DATA_DIR, "reviews.json");
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const ALLOWED_AVATAR_URLS = new Set<string>([
  "/src/assets/images/avatar_yarn_lavender_1797812761209.jpg",
  "/src/assets/images/avatar_yarn_pink_1797812761663.jpg",
  "/src/assets/images/avatar_yarn_sage_1797812761886.jpg",
  "/src/assets/images/avatar_crochet_bear_1797812762191.jpg",
  "/src/assets/images/avatar_crochet_daisy_1797812762802.jpg",
  "/src/assets/images/avatar_crochet_teacup_1797812762335.jpg",
]);

interface PendingReview {
  id: string;
  name: string;
  category: string;
  quote: string;
  avatarUrl: string;
  initials: string;
  createdAt: string;
}

interface StoredAdminAuth {
  username: string;
  passwordSalt: string;
  passwordHash: string;
  updatedAt: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

interface LoginRateRecord {
  attempts: number;
  resetAt: number;
}

const activeSessions = new Map<string, SessionRecord>();
const loginRateMap = new Map<string, LoginRateRecord>();
const reviewRateMap = new Map<string, LoginRateRecord>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function assertInsideDataDir(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error("Invalid storage path");
  }
  return resolved;
}

function atomicWriteJson(filePath: string, payload: unknown): void {
  ensureDataDir();
  const safePath = assertInsideDataDir(filePath);
  const tmpPath = `${safePath}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmpPath, safePath);
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || "").trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (username.length > 0 && password.length > 0) {
    return { username, password };
  }
  return null;
}

function readStoredAdminAuth(): StoredAdminAuth | null {
  try {
    const safePath = assertInsideDataDir(AUTH_FILE);
    if (!fs.existsSync(safePath)) return null;
    const raw = JSON.parse(fs.readFileSync(safePath, "utf8")) as Partial<StoredAdminAuth>;
    if (
      typeof raw.username === "string" &&
      typeof raw.passwordSalt === "string" &&
      typeof raw.passwordHash === "string"
    ) {
      return {
        username: raw.username,
        passwordSalt: raw.passwordSalt,
        passwordHash: raw.passwordHash,
        updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Burn equal time before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasswordAgainstStored(password: string, stored: StoredAdminAuth): boolean {
  const derived = hashPassword(password, stored.passwordSalt).hash;
  return safeEqualString(derived, stored.passwordHash);
}

function createSessionToken(username: string): string {
  const nonce = crypto.randomBytes(24).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${username}:${nonce}`)
    .digest("base64url");
  const token = `${nonce}.${signature}`;
  activeSessions.set(token, { username, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token.length > 10 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const session = activeSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeSessions.delete(token);
    res.status(401).json({ error: "Session expired. Please sign in again." });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = session.username;
  next();
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginRateMap.get(ip);
  if (!entry || entry.resetAt < now) {
    loginRateMap.set(ip, { attempts: 1, resetAt: now + 60_000 });
    return true;
  }
  entry.attempts += 1;
  return entry.attempts <= 12;
}

function checkReviewRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = reviewRateMap.get(ip);
  if (!entry || entry.resetAt < now) {
    reviewRateMap.set(ip, { attempts: 1, resetAt: now + 600_000 });
    return true;
  }
  entry.attempts += 1;
  return entry.attempts <= 5;
}

function readPendingReviews(): PendingReview[] {
  try {
    const safePath = assertInsideDataDir(REVIEWS_FILE);
    if (!fs.existsSync(safePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(safePath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r): r is PendingReview => r && typeof r.id === "string" && typeof r.name === "string" && typeof r.quote === "string")
      .slice(0, 100);
  } catch {
    return [];
  }
}

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// =========================================================
// SAFE SANITIZATION HELPERS
// =========================================================
function cleanStr(val: unknown, fallback: string, maxLen = 600): string {
  if (typeof val !== "string") return fallback;
  return val.trim().slice(0, maxLen);
}

function cleanUrl(val: unknown, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim().slice(0, 500);
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#") || trimmed.startsWith("/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function cleanEmail(val: unknown, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim().slice(0, 120);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : fallback;
}

function cleanStringArray(val: unknown, fallback: string[], maxItems = 60, maxLen = 180): string[] {
  if (!Array.isArray(val)) return fallback;
  const out = val
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
  return out.length > 0 ? out : fallback;
}

function sanitizeSiteConfig(input: unknown): SiteConfig {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, any>;
  const d = DEFAULT_SITE_CONFIG;

  const stats = Array.isArray(src.stats)
    ? src.stats.slice(0, 4).map((item: any, idx: number) => ({
        value: cleanStr(item?.value, d.stats[idx]?.value ?? "", 40),
        label: cleanStr(item?.label, d.stats[idx]?.label ?? "", 60),
        countTarget:
          typeof item?.countTarget === "number" && Number.isFinite(item.countTarget) && item.countTarget >= 0
            ? Math.min(Math.round(item.countTarget), 10_000_000)
            : null,
        suffix: cleanStr(item?.suffix, "", 8),
      }))
    : d.stats;

  const folders = Array.isArray(src.folders)
    ? src.folders
        .slice(0, 36)
        .map((f: any) => ({
          emoji: cleanStr(f?.emoji, "📁", 8),
          name: cleanStr(f?.name, "Category", 60),
          isMore: Boolean(f?.isMore),
          subtitle: f?.subtitle ? cleanStr(f.subtitle, "", 120) : undefined,
        }))
        .filter((f: any) => f.name.length > 0)
    : d.folders;

  const gallery = Array.isArray(src.gallery)
    ? src.gallery
        .slice(0, 16)
        .map((g: any) => ({
          image: cleanUrl(g?.image, d.gallery[0].image),
          title: cleanStr(g?.title, "Pattern Pack", 80),
          shortLabel: cleanStr(g?.shortLabel, "", 80),
          desc: cleanStr(g?.desc, "", 320),
          cropBottom: Boolean(g?.cropBottom),
        }))
    : d.gallery;

  const perfectFor = Array.isArray(src.perfectFor)
    ? src.perfectFor.slice(0, 16).map((a: any) => ({
        emoji: cleanStr(a?.emoji, "🧶", 8),
        title: cleanStr(a?.title, "Makers", 60),
      }))
    : d.perfectFor;

  const benefits = Array.isArray(src.benefits)
    ? src.benefits.slice(0, 16).map((b: any) => ({
        title: cleanStr(b?.title, "", 120),
        desc: cleanStr(b?.desc, "", 320),
      })).filter((b: any) => b.title.length > 0)
    : d.benefits;

  const steps = Array.isArray(src.steps)
    ? src.steps.slice(0, 6).map((s: any) => ({
        title: cleanStr(s?.title, "", 120),
        desc: cleanStr(s?.desc, "", 280),
      })).filter((s: any) => s.title.length > 0)
    : d.steps;

  const results = Array.isArray(src.results)
    ? src.results.slice(0, 18).map((r: any) => ({
        category: cleanStr(r?.category, "General", 60),
        title: cleanStr(r?.title, "Finished Project", 100),
        caption: cleanStr(r?.caption, "", 200),
        image: cleanUrl(r?.image, d.results[0].image),
      })).filter((r: any) => r.title.length > 0 && r.image.length > 0)
    : d.results;

  const testimonials = Array.isArray(src.testimonials)
    ? src.testimonials.slice(0, 12).map((t: any) => ({
        quote: cleanStr(t?.quote, "", 420),
        name: cleanStr(t?.name, "[Customer name]", 80),
        meta: cleanStr(t?.meta, "", 80),
        initials: cleanStr(t?.initials, "CN", 4),
        avatarUrl: t?.avatarUrl ? cleanUrl(t.avatarUrl, "") : "",
        timeAgo: cleanStr(t?.timeAgo, "", 32),
        likes: cleanStr(t?.likes, "", 24),
        comments: cleanStr(t?.comments, "", 32),
      })).filter((t: any) => t.quote.length > 0)
    : d.testimonials;

  const faqs = Array.isArray(src.faqs)
    ? src.faqs.slice(0, 30).map((f: any) => ({
        question: cleanStr(f?.question, "", 200),
        answer: cleanStr(f?.answer, "", 1200),
      })).filter((f: any) => f.question.length > 0)
    : d.faqs;

  const rawTiers = src.pricingSection?.tiers;
  const tiers = Array.isArray(rawTiers)
    ? rawTiers.slice(0, 4).map((t: any, idx: number) => ({
        id: cleanStr(t?.id, `tier-${idx + 1}`, 40).replace(/[^a-zA-Z0-9_-]/g, "") || `tier-${idx + 1}`,
        name: cleanStr(t?.name, "Bundle Option", 80),
        badge: cleanStr(t?.badge, "", 40),
        price: cleanStr(t?.price, "$XX", 24),
        oldPrice: cleanStr(t?.oldPrice, "", 24),
        description: cleanStr(t?.description, "", 240),
        features: cleanStringArray(t?.features, ["Instant digital download"], 16, 140),
        buttonText: cleanStr(t?.buttonText, "Get Instant Access", 60),
        checkoutUrl: cleanUrl(t?.checkoutUrl, cleanUrl(src.checkoutUrl, d.checkoutUrl)),
        highlighted: Boolean(t?.highlighted),
      }))
    : d.pricingSection.tiers;

  return {
    brandName: cleanStr(src.brandName, d.brandName, 80),
    tagline: cleanStr(src.tagline, d.tagline, 140),
    logoPath: cleanUrl(src.logoPath, d.logoPath),
    announcementText: cleanStr(src.announcementText, d.announcementText, 180),
    supportEmail: cleanEmail(src.supportEmail, d.supportEmail),
    currency: cleanStr(src.currency, d.currency, 8).toUpperCase(),
    currentPrice: cleanStr(src.currentPrice, d.currentPrice, 24),
    oldPrice: cleanStr(src.oldPrice, d.oldPrice, 24),
    discountText: cleanStr(src.discountText, d.discountText, 32),
    priceNote: cleanStr(src.priceNote, d.priceNote, 80),
    checkoutUrl: cleanUrl(src.checkoutUrl, d.checkoutUrl),
    showCountdown: Boolean(src.showCountdown),
    countdownMinutes:
      typeof src.countdownMinutes === "number" && Number.isFinite(src.countdownMinutes)
        ? Math.max(5, Math.min(1440, Math.round(src.countdownMinutes)))
        : d.countdownMinutes,
    countdownLabel: cleanStr(src.countdownLabel, d.countdownLabel, 80),

    hero: {
      bundleLabel: cleanStr(src.hero?.bundleLabel, d.hero.bundleLabel, 120),
      bundleSublabel: cleanStr(src.hero?.bundleSublabel, d.hero.bundleSublabel, 80),
      headlinePrefix: cleanStr(src.hero?.headlinePrefix, d.hero.headlinePrefix, 100),
      headlineHighlight: cleanStr(src.hero?.headlineHighlight, d.hero.headlineHighlight, 40),
      headlineSuffix: cleanStr(src.hero?.headlineSuffix, d.hero.headlineSuffix, 160),
      subheadline: cleanStr(src.hero?.subheadline, d.hero.subheadline, 400),
      primaryCta: cleanStr(src.hero?.primaryCta, d.hero.primaryCta, 60),
      secondaryCta: cleanStr(src.hero?.secondaryCta, d.hero.secondaryCta, 60),
      badgeText: cleanStr(src.hero?.badgeText, d.hero.badgeText, 60),
      captionNote: cleanStr(src.hero?.captionNote, d.hero.captionNote, 140),
      trustBadges: cleanStringArray(src.hero?.trustBadges, d.hero.trustBadges, 6, 40),
      frontImage: cleanUrl(src.hero?.frontImage, d.hero.frontImage),
      leftImage: cleanUrl(src.hero?.leftImage, d.hero.leftImage),
      rightImage: cleanUrl(src.hero?.rightImage, d.hero.rightImage),
      peekImage: cleanUrl(src.hero?.peekImage, d.hero.peekImage),
    },

    stats: stats.length > 0 ? stats : d.stats,
    includedHeading: {
      kicker: cleanStr(src.includedHeading?.kicker, d.includedHeading.kicker, 80),
      title: cleanStr(src.includedHeading?.title, d.includedHeading.title, 120),
      subtitle: cleanStr(src.includedHeading?.subtitle, d.includedHeading.subtitle, 280),
    },
    includedItems: cleanStringArray(src.includedItems, d.includedItems, 60, 120),

    collectionHeading: {
      kicker: cleanStr(src.collectionHeading?.kicker, d.collectionHeading.kicker, 80),
      title: cleanStr(src.collectionHeading?.title, d.collectionHeading.title, 120),
      subtitle: cleanStr(src.collectionHeading?.subtitle, d.collectionHeading.subtitle, 280),
    },
    folders: folders.length > 0 ? folders : d.folders,

    galleryHeading: {
      title: cleanStr(src.galleryHeading?.title, d.galleryHeading.title, 120),
      subtitle: cleanStr(src.galleryHeading?.subtitle, d.galleryHeading.subtitle, 260),
    },
    gallery: gallery.length > 0 ? gallery : d.gallery,

    midCta: {
      title: cleanStr(src.midCta?.title, d.midCta.title, 140),
      subtitle: cleanStr(src.midCta?.subtitle, d.midCta.subtitle, 280),
      buttonText: cleanStr(src.midCta?.buttonText, d.midCta.buttonText, 60),
      note: cleanStr(src.midCta?.note, d.midCta.note, 140),
    },

    perfectForHeading: {
      kicker: cleanStr(src.perfectForHeading?.kicker, d.perfectForHeading.kicker, 80),
      title: cleanStr(src.perfectForHeading?.title, d.perfectForHeading.title, 120),
      subtitle: cleanStr(src.perfectForHeading?.subtitle, d.perfectForHeading.subtitle, 280),
    },
    perfectFor: perfectFor.length > 0 ? perfectFor : d.perfectFor,

    benefitsHeading: {
      kicker: cleanStr(src.benefitsHeading?.kicker, d.benefitsHeading.kicker, 80),
      title: cleanStr(src.benefitsHeading?.title, d.benefitsHeading.title, 120),
      subtitle: cleanStr(src.benefitsHeading?.subtitle, d.benefitsHeading.subtitle, 280),
    },
    benefits: benefits.length > 0 ? benefits : d.benefits,

    comparisonHeading: {
      kicker: cleanStr(src.comparisonHeading?.kicker, d.comparisonHeading.kicker, 80),
      title: cleanStr(src.comparisonHeading?.title, d.comparisonHeading.title, 120),
      subtitle: cleanStr(src.comparisonHeading?.subtitle, d.comparisonHeading.subtitle, 280),
    },
    comparison: {
      leftTitle: cleanStr(src.comparison?.leftTitle, d.comparison.leftTitle, 100),
      leftPriceLabel: cleanStr(src.comparison?.leftPriceLabel, d.comparison.leftPriceLabel, 100),
      leftItems: cleanStringArray(src.comparison?.leftItems, d.comparison.leftItems, 12, 160),
      rightTitle: cleanStr(src.comparison?.rightTitle, d.comparison.rightTitle, 100),
      rightButtonText: cleanStr(src.comparison?.rightButtonText, d.comparison.rightButtonText, 60),
      rightItems: cleanStringArray(src.comparison?.rightItems, d.comparison.rightItems, 12, 160),
    },

    howItWorksHeading: {
      kicker: cleanStr(src.howItWorksHeading?.kicker, d.howItWorksHeading.kicker, 80),
      title: cleanStr(src.howItWorksHeading?.title, d.howItWorksHeading.title, 120),
      subtitle: cleanStr(src.howItWorksHeading?.subtitle, d.howItWorksHeading.subtitle, 280),
    },
    steps: steps.length > 0 ? steps : d.steps,

    pricingSection: {
      enabled: Boolean(src.pricingSection?.enabled),
      kicker: cleanStr(src.pricingSection?.kicker, d.pricingSection.kicker, 80),
      title: cleanStr(src.pricingSection?.title, d.pricingSection.title, 120),
      subtitle: cleanStr(src.pricingSection?.subtitle, d.pricingSection.subtitle, 260),
      tiers: tiers.length > 0 ? tiers : d.pricingSection.tiers,
    },

    resultsHeading: {
      kicker: cleanStr(src.resultsHeading?.kicker, d.resultsHeading.kicker, 80),
      title: cleanStr(src.resultsHeading?.title, d.resultsHeading.title, 120),
      subtitle: cleanStr(src.resultsHeading?.subtitle, d.resultsHeading.subtitle, 260),
    },
    results: results.length > 0 ? results : d.results,

    reviewsHeading: {
      kicker: cleanStr(src.reviewsHeading?.kicker, d.reviewsHeading.kicker, 80),
      title: cleanStr(src.reviewsHeading?.title, d.reviewsHeading.title, 120),
      subtitle: cleanStr(src.reviewsHeading?.subtitle, d.reviewsHeading.subtitle, 260),
    },
    showReviewsPlaceholderNotice:
      typeof src.showReviewsPlaceholderNotice === "boolean"
        ? src.showReviewsPlaceholderNotice
        : d.showReviewsPlaceholderNotice,
    testimonials,

    importantNotice: {
      badge: cleanStr(src.importantNotice?.badge, d.importantNotice.badge, 40),
      title: cleanStr(src.importantNotice?.title, d.importantNotice.title, 120),
      lead: cleanStr(src.importantNotice?.lead, d.importantNotice.lead, 240),
      body: cleanStr(src.importantNotice?.body, d.importantNotice.body, 560),
      image: cleanUrl(src.importantNotice?.image, d.importantNotice.image),
      points: cleanStringArray(src.importantNotice?.points, d.importantNotice.points, 8, 160),
    },

    faqHeading: {
      kicker: cleanStr(src.faqHeading?.kicker, d.faqHeading.kicker, 80),
      title: cleanStr(src.faqHeading?.title, d.faqHeading.title, 120),
      subtitle: cleanStr(src.faqHeading?.subtitle, d.faqHeading.subtitle, 260),
    },
    faqs: faqs.length > 0 ? faqs : d.faqs,

    finalCta: {
      title: cleanStr(src.finalCta?.title, d.finalCta.title, 140),
      subtitle: cleanStr(src.finalCta?.subtitle, d.finalCta.subtitle, 280),
      buttonText: cleanStr(src.finalCta?.buttonText, d.finalCta.buttonText, 60),
    },

    footer: {
      disclaimer: cleanStr(src.footer?.disclaimer, d.footer.disclaimer, 600),
      policies: {
        privacy: {
          title: cleanStr(src.footer?.policies?.privacy?.title, d.footer.policies.privacy.title, 120),
          body: cleanStr(src.footer?.policies?.privacy?.body, d.footer.policies.privacy.body, 1800),
          url: src.footer?.policies?.privacy?.url ? cleanUrl(src.footer.policies.privacy.url, "") : "",
        },
        terms: {
          title: cleanStr(src.footer?.policies?.terms?.title, d.footer.policies.terms.title, 120),
          body: cleanStr(src.footer?.policies?.terms?.body, d.footer.policies.terms.body, 1800),
          url: src.footer?.policies?.terms?.url ? cleanUrl(src.footer.policies.terms.url, "") : "",
        },
        refund: {
          title: cleanStr(src.footer?.policies?.refund?.title, d.footer.policies.refund.title, 120),
          body: cleanStr(src.footer?.policies?.refund?.body, d.footer.policies.refund.body, 1800),
          url: src.footer?.policies?.refund?.url ? cleanUrl(src.footer.policies.refund.url, "") : "",
        },
        contact: {
          title: cleanStr(src.footer?.policies?.contact?.title, d.footer.policies.contact.title, 120),
          body: cleanStr(src.footer?.policies?.contact?.body, d.footer.policies.contact.body, 1800),
          url: src.footer?.policies?.contact?.url ? cleanUrl(src.footer.policies.contact.url, "") : "",
        },
      },
    },
  };
}

function readSiteConfig(): SiteConfig {
  try {
    const safePath = assertInsideDataDir(CONFIG_FILE);
    if (!fs.existsSync(safePath)) {
      return DEFAULT_SITE_CONFIG;
    }
    const parsed = JSON.parse(fs.readFileSync(safePath, "utf8"));
    return sanitizeSiteConfig(parsed);
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "512kb" }));

  // Basic security headers for API and pages
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // =========================================================
  // PUBLIC SITE CONFIG ROUTE
  // =========================================================
  app.get("/api/site-config", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(readSiteConfig());
  });

  // =========================================================
  // ADMIN AUTH ROUTES
  // =========================================================
  app.get("/api/admin/status", (_req, res) => {
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      res.json({ configured: true, envManaged: true });
      return;
    }
    const stored = readStoredAdminAuth();
    res.json({ configured: Boolean(stored), envManaged: false });
  });

  app.post("/api/admin/setup", (req, res) => {
    if (getEnvAdminCredentials()) {
      res.status(403).json({ error: "Admin credentials are managed by environment secrets." });
      return;
    }
    if (readStoredAdminAuth()) {
      res.status(403).json({ error: "Admin account is already set up. Please sign in." });
      return;
    }
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (username.length < 3 || username.length > 40) {
      res.status(400).json({ error: "Username must be between 3 and 40 characters." });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: "Password must be between 4 and 128 characters." });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const record: StoredAdminAuth = {
      username,
      passwordSalt: salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    atomicWriteJson(AUTH_FILE, record);

    const token = createSessionToken(username);
    res.status(201).json({ token, username, envManaged: false });
  });

  app.post("/api/admin/login", (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({ error: "Too many sign-in attempts. Please wait a minute and try again." });
      return;
    }

    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!username || !password) {
      res.status(400).json({ error: "Please enter both username and password." });
      return;
    }

    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      const okUser = safeEqualString(username, envAdmin.username);
      const okPass = safeEqualString(password, envAdmin.password);
      if (!okUser || !okPass) {
        res.status(401).json({ error: "Invalid username or password." });
        return;
      }
      const token = createSessionToken(envAdmin.username);
      res.json({ token, username: envAdmin.username, envManaged: true });
      return;
    }

    const stored = readStoredAdminAuth();
    if (!stored) {
      res.status(409).json({ error: "Admin account has not been set up yet." });
      return;
    }

    const okUser = safeEqualString(username, stored.username);
    const okPass = verifyPasswordAgainstStored(password, stored);
    if (!okUser || !okPass) {
      res.status(401).json({ error: "Invalid username or password." });
      return;
    }

    const token = createSessionToken(stored.username);
    res.json({ token, username: stored.username, envManaged: false });
  });

  app.post("/api/admin/logout", (req, res) => {
    const token = extractBearerToken(req);
    if (token) activeSessions.delete(token);
    res.json({ ok: true });
  });

  app.get("/api/admin/me", requireAdminAuth, (req, res) => {
    res.json({
      username: (req as Request & { adminUser?: string }).adminUser || "",
      envManaged: Boolean(getEnvAdminCredentials()),
      images: AVAILABLE_IMAGES,
    });
  });

  app.post("/api/admin/credentials", requireAdminAuth, (req, res) => {
    if (getEnvAdminCredentials()) {
      res.status(403).json({ error: "Credentials are managed via environment variables (ADMIN_USERNAME / ADMIN_PASSWORD)." });
      return;
    }
    const stored = readStoredAdminAuth();
    if (!stored) {
      res.status(409).json({ error: "No admin account found." });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newUsername = typeof req.body?.newUsername === "string" ? req.body.newUsername.trim() : stored.username;
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!verifyPasswordAgainstStored(currentPassword, stored)) {
      res.status(401).json({ error: "Current password is incorrect." });
      return;
    }
    if (newUsername.length < 3 || newUsername.length > 40) {
      res.status(400).json({ error: "New username must be 3–40 characters." });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: "New password must be at least 6 characters." });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    atomicWriteJson(AUTH_FILE, {
      username: newUsername,
      passwordSalt: salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    });

    // Invalidate all existing sessions and return a fresh one
    activeSessions.clear();
    const token = createSessionToken(newUsername);
    res.json({ ok: true, token, username: newUsername });
  });

  // =========================================================
  // PROTECTED SITE CONFIG MUTATION ROUTES
  // =========================================================
  app.put("/api/admin/site-config", requireAdminAuth, (req, res) => {
    if (!req.body || typeof req.body !== "object") {
      res.status(400).json({ error: "Invalid site configuration payload." });
      return;
    }
    const sanitized = sanitizeSiteConfig(req.body);
    atomicWriteJson(CONFIG_FILE, sanitized);
    res.json({ ok: true, config: sanitized, savedAt: new Date().toISOString() });
  });

  app.post("/api/admin/site-config/reset", requireAdminAuth, (_req, res) => {
    atomicWriteJson(CONFIG_FILE, DEFAULT_SITE_CONFIG);
    res.json({ ok: true, config: DEFAULT_SITE_CONFIG, savedAt: new Date().toISOString() });
  });

  // =========================================================
  // PUBLIC CUSTOMER REVIEW SUBMISSION & ADMIN MODERATION
  // =========================================================
  app.post("/api/reviews", (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkReviewRateLimit(ip)) {
      res.status(429).json({ error: "Please wait a few minutes before submitting another review." });
      return;
    }

    const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 60) : "";
    const category = typeof req.body?.category === "string" ? req.body.category.trim().slice(0, 60) : "";
    const quote = typeof req.body?.quote === "string" ? req.body.quote.trim().slice(0, 420) : "";
    const rawAvatar = typeof req.body?.avatarUrl === "string" ? req.body.avatarUrl.trim() : "";
    const avatarUrl = ALLOWED_AVATAR_URLS.has(rawAvatar) ? rawAvatar : "";

    if (name.length < 2) {
      res.status(400).json({ error: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (quote.length < 10) {
      res.status(400).json({ error: "Please share a short review (at least 10 characters)." });
      return;
    }

    const list = readPendingReviews();
    if (list.length >= 100) {
      res.status(503).json({ error: "Review inbox is full. Please try again later." });
      return;
    }

    const entry: PendingReview = {
      id: crypto.randomUUID(),
      name,
      category,
      quote,
      avatarUrl,
      initials: buildInitials(name),
      createdAt: new Date().toISOString(),
    };
    list.unshift(entry);
    atomicWriteJson(REVIEWS_FILE, list);
    res.status(201).json({ ok: true, id: entry.id, message: "Thank you! Your review has been sent for approval." });
  });

  app.get("/api/admin/reviews", requireAdminAuth, (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ pending: readPendingReviews() });
  });

  app.post("/api/admin/reviews/:id/approve", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id : "";
    const list = readPendingReviews();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Pending review not found." });
      return;
    }

    const item = list[idx];
    list.splice(idx, 1);
    atomicWriteJson(REVIEWS_FILE, list);

    const cfg = readSiteConfig();
    const formattedDate = new Date(item.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const newCard = {
      quote: item.quote,
      name: item.name,
      meta: item.category || "Customer review",
      initials: item.initials,
      avatarUrl: item.avatarUrl,
      timeAgo: formattedDate,
      likes: "",
      comments: "",
    };
    const nextConfig = sanitizeSiteConfig({
      ...cfg,
      showReviewsPlaceholderNotice: false,
      testimonials: [newCard, ...cfg.testimonials].slice(0, 12),
    });
    atomicWriteJson(CONFIG_FILE, nextConfig);
    res.json({ ok: true, config: nextConfig, pending: list });
  });

  app.delete("/api/admin/reviews/:id", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id : "";
    const list = readPendingReviews();
    const next = list.filter((r) => r.id !== id);
    if (next.length === list.length) {
      res.status(404).json({ error: "Pending review not found." });
      return;
    }
    atomicWriteJson(REVIEWS_FILE, next);
    res.json({ ok: true, pending: next });
  });

  // =========================================================
  // FRONTEND SERVING (Vite dev middleware / production dist)
  // =========================================================
  const seoStaticDir = IS_PROD ? path.resolve(__dirname, "dist") : path.resolve(__dirname, "public");
  app.get("/robots.txt", (_req, res) => {
    res.setHeader("Content-Type", "text/plain; charset=UTF-8");
    res.sendFile(path.join(seoStaticDir, "robots.txt"));
  });
  app.get("/sitemap.xml", (_req, res) => {
    res.setHeader("Content-Type", "application/xml; charset=UTF-8");
    res.sendFile(path.join(seoStaticDir, "sitemap.xml"));
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "mpa",
    });

    app.get(["/admin", "/admin/"], async (req, res, next) => {
      try {
        const htmlPath = path.resolve(__dirname, "admin/index.html");
        const raw = fs.readFileSync(htmlPath, "utf8");
        const transformed = await vite.transformIndexHtml(req.originalUrl, raw);
        res.status(200).setHeader("Content-Type", "text/html").setHeader("X-Robots-Tag", "noindex, nofollow").end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);

    app.get("/", async (req, res, next) => {
      try {
        const htmlPath = path.resolve(__dirname, "index.html");
        const raw = fs.readFileSync(htmlPath, "utf8");
        const transformed = await vite.transformIndexHtml(req.originalUrl, raw);
        res.status(200).setHeader("Content-Type", "text/html").end(transformed);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir, {
      maxAge: "1d",
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    }));
    app.get(["/admin", "/admin/"], (_req, res) => {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      res.sendFile(path.join(distDir, "admin/index.html"));
    });
    app.get("/", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
    app.use((_req, res) => {
      res.status(404).type("text/plain").send("404 Not Found");
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`mycrochet.shop server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

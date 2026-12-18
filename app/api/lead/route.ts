import { env } from "cloudflare:workers";
import { recordEvent } from "../../lib/analytics";
import { crmLater } from "../../lib/crm";
import { notifyLater } from "../../lib/notify";
import { BUDGET_UNSURE, budgetBelowStart } from "../../lib/leadBudget";
import liteData from "../../lib/catalog/projects-lite.json";

/**
 * One endpoint for every property form. Each submission becomes one row in the
 * `leads` table with where it came from (page, ad click ids, campaign tags) and
 * a simple 0–100 intent score, so the team can sort good leads from weak ones.
 */
const kinds = new Set(["ad", "project", "visit", "snapshot", "report", "nri", "commercial", "callback"]);

type Body = Record<string, unknown>;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function json(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Keep digits and a leading +. Indian mobiles must be 10 digits starting 6–9. */
function normalisePhone(raw: string, allowInternational: boolean) {
  const digits = raw.replace(/[^\d+]/g, "");
  const indian = digits.replace(/^(\+?91|0)/, "");
  if (/^[6-9]\d{9}$/.test(indian)) return `+91${indian}`;
  if (allowInternational && /^\+\d{8,15}$/.test(digits)) return digits;
  return "";
}

/** The firm's own numbers. People copy them off ads into the form; those are never leads. */
const OWN_NUMBERS = new Set(["+919916866667", "+918746871902"]);

/** Numbers nobody owns: one digit repeated, or a keyboard run. */
function looksFake(phone: string) {
  const d = phone.replace(/^\+91/, "");
  return /^(\d)\1{9}$/.test(d) || d === "9876543210" || d === "9123456789" || d === "6789012345";
}

/** Starting price of each project, in lakh, so a budget can be checked against the home it is asking about. */
const startLakhBySlug = new Map((liteData as { slug: string; priceLakh?: number | null }[]).map((p) => [p.slug, p.priceLakh ?? null]));

/** Higher = more likely a real buyer. Shown on the desk, never to the visitor. */
function scoreLead(kind: string, answers: Record<string, string>, hasEmail: boolean, belowStart: boolean) {
  let score = { ad: 40, report: 55, visit: 50, snapshot: 35, project: 30, nri: 35, commercial: 35, callback: 20 }[kind] ?? 20;
  const when = answers.timeline ?? "";
  if (when === "0-3 months") score += 25;
  else if (when === "3-6 months") score += 15;
  else if (when === "6-12 months") score += 5;
  if (belowStart) score -= 25;
  else if (answers.budget && answers.budget !== BUDGET_UNSURE) score += 10;
  if (answers.purpose) score += 5;
  if (answers.loan === "Pre-approved" || answers.loan === "Not needed") score += 5;
  if (hasEmail) score += 5;
  return Math.max(0, Math.min(100, score));
}

async function verifyTurnstile(token: string, request: Request) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token, remoteip: request.headers.get("CF-Connecting-IP") || undefined }),
  });
  if (!verification.ok) return false;
  const result = (await verification.json()) as { success?: boolean };
  return result.success === true;
}

/**
 * Sites of our own on other hostnames (the Embassy Millennium site at embassy.100yards.in)
 * send their enquiries here from the visitor's browser, so this API answers them with CORS.
 */
const PARTNER_ORIGINS = new Set([
  "https://embassy.100yards.in",
  "https://embassyproperties.in",
  "https://www.embassyproperties.in",
]);
function withCors(request: Request, response: Response) {
  const origin = request.headers.get("Origin") ?? "";
  if (PARTNER_ORIGINS.has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
  }
  return response;
}

export function OPTIONS(request: Request) {
  const origin = request.headers.get("Origin") ?? "";
  if (!PARTNER_ORIGINS.has(origin)) return new Response(null, { status: 204 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  });
}

export async function POST(request: Request) {
  return withCors(request, await handleLead(request));
}

async function handleLead(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return json({ message: "Please check the form and try again." }, 400);
  }

  // Honeypot: bots fill it, people never see it. Pretend success.
  if (clean(body.website, 200)) return json({ message: "Thank you. Our team will contact you shortly." }, 201);

  const kind = clean(body.kind, 20);
  const name = clean(body.name, 100);
  const email = clean(body.email, 160).toLowerCase();
  const phone = normalisePhone(clean(body.phone, 30), kind === "nri");

  if (!kinds.has(kind)) return json({ message: "Please check the form and try again." }, 400);
  if (name.length < 2) return json({ message: "Please enter your name." }, 400);
  if (!phone) {
    return json({ message: kind === "nri" ? "Please enter your number with country code, for example +971 55 123 4567." : "Please enter a valid 10-digit mobile number." }, 400);
  }
  if (OWN_NUMBERS.has(phone) || looksFake(phone)) return json({ message: "Please enter your own mobile number so we can call you." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ message: "Please enter a valid email address." }, 400);
  if (kind === "report" && !email) return json({ message: "Please add an email address so we can send the report." }, 400);
  if (body.consent !== true) return json({ message: "Please tick the consent box so we may contact you." }, 400);
  if (!(await verifyTurnstile(clean(body.turnstileToken, 2048), request))) {
    return json({ message: "The security check could not be verified. Please try again." }, 400);
  }

  const rawAnswers = body.answers && typeof body.answers === "object" ? (body.answers as Record<string, unknown>) : {};
  const answers: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawAnswers).slice(0, 16)) {
    const v = clean(value, 300);
    if (v) answers[key.slice(0, 40)] = v;
  }
  const attribution = body.attribution && typeof body.attribution === "object" ? (body.attribution as Record<string, unknown>) : {};
  const at = (key: string, max = 200) => clean(attribution[key], max) || null;
  const sourcePath = clean(body.sourcePath, 200).startsWith("/") ? clean(body.sourcePath, 200) : "/";

  try {
    const now = new Date().toISOString();
    // The same number again within 30 minutes is one enquiry, not two: no second row, no second CRM entry.
    const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const repeat = await env.ACADEMY_DB.prepare("SELECT id FROM leads WHERE phone = ? AND created_at > ? LIMIT 1").bind(phone, since).first<{ id: string }>();
    if (repeat) return json({ id: repeat.id, qualified: false, message: "Thank you. Our team will call you shortly." }, 201);

    // An ad enquiry whose budget is below the project's own starting price is kept on the desk
    // but not sent to the sales team's CRM. On an area page there is no one price, so only the
    // lowest band is out of range.
    const projectSlug = clean(body.projectSlug, 120);
    const belowStart = budgetBelowStart(answers.budget, startLakhBySlug.get(projectSlug));
    const belowRange = kind === "ad" && belowStart;
    // "Not sure yet" still reaches the team, but the ad platforms are not told it was a buyer.
    const unsure = kind === "ad" && answers.budget === BUDGET_UNSURE;
    const score = scoreLead(kind, answers, Boolean(email), belowStart);
    const id = crypto.randomUUID();
    await env.ACADEMY_DB.prepare(
      `INSERT INTO leads (id, kind, name, phone, email, project_slug, project_name, answers, score, source_path,
        utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid, referrer, consent_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id, kind, name, phone, email || null,
      projectSlug || null, clean(body.projectName, 160) || null,
      JSON.stringify(answers), score, sourcePath,
      at("utm_source"), at("utm_medium"), at("utm_campaign"), at("utm_content"), at("utm_term"),
      at("gclid", 300), at("fbclid", 300), at("referrer", 300), now, now, now,
    ).run();

    recordEvent("lead_submitted", kind, sourcePath);
    // The lead is saved. Telling the team by email is extra and can never fail the form.
    if (!belowRange) await notifyLater({ kind, name, phone, email: email || null, project: clean(body.projectName, 160) || null, answers, sourcePath, source: at("utm_source") || at("referrer", 300), score, origin: new URL(request.url).origin });
    // And into the sales team's CRM, where the lead is assigned and followed up.
    if (!belowRange) await crmLater({ kind, name, phone, email: email || null, projectSlug: projectSlug || null, projectName: clean(body.projectName, 160) || null, answers, sourcePath, score, attribution: { utm_source: at("utm_source"), utm_campaign: at("utm_campaign"), utm_term: at("utm_term"), gclid: at("gclid", 300), fbclid: at("fbclid", 300), referrer: at("referrer", 300) } });
    return json({ id, qualified: !belowRange && !unsure, inRange: !belowRange, message: belowRange ? "Thank you. Homes in this project start above the budget you chose." : "Thank you. Our team will call you shortly." }, 201);
  } catch (error) {
    console.error("Lead submission failed", error);
    return json({ message: "We could not save your details just now. Please try again in a few minutes, or email sales@100yards.in." }, 503);
  }
}

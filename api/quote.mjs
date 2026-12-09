import { Resend } from "resend";
import {
  isQuoteContact,
  isQuoteShareLink,
  quoteFileError,
  quoteFileExtension,
} from "../assets/quote-validation.mjs";

const text = (value, maximum) =>
  typeof value === "string" ? value.trim().slice(0, maximum) : "";

const log = (level, event, context = {}) => {
  console[level](
    JSON.stringify({
      timestamp: new Date().toISOString(),
      service: "quote-email",
      event,
      ...context,
    }),
  );
};

const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function POST(request) {
  const requestOrigin = request.headers.get("origin");
  if (requestOrigin && requestOrigin !== new URL(request.url).origin) {
    log("warn", "request_rejected", { reason: "origin_mismatch" });
    return json({ error: "Request origin is not allowed." }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  const multipart = contentType.startsWith("multipart/form-data");
  if (!multipart && !contentType.startsWith("application/json")) {
    return json({ error: "Unsupported request format." }, 415);
  }

  if (multipart && isUploadLimited(request)) {
    return json({ error: "Too many upload attempts." }, 429);
  }

  let body;
  let file;
  try {
    if (multipart) {
      const form = await request.formData();
      const files = form.getAll("attachment");
      if (files.length !== 1 || !(files[0] instanceof File)) {
        return json({ field: "attachment" }, 400);
      }
      file = files[0];
      body = JSON.parse(form.get("quote"));
    } else {
      body = await request.json();
    }
  } catch {
    return json({ error: "The request could not be read." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "The request could not be read." }, 400);
  }

  const requestId = text(body.requestId, 100);
  const contact = text(body.contact, 160);
  const details = text(body.details, 1500);
  const shareLink = text(body.shareLink, 2049);
  const campaign = Array.isArray(body.campaign)
    ? body.campaign
        .slice(0, 5)
        .map((item) => text(item, 140))
        .filter(Boolean)
    : [];

  if (text(body.companyWebsite, 200)) {
    log("warn", "request_rejected", {
      request_id: requestId,
      reason: "honeypot",
    });
    return json({ ok: true });
  }

  if (!requestId || !contact || !details) {
    log("warn", "request_rejected", {
      request_id: requestId,
      reason: "validation",
    });
    return json(
      {
        error:
          "Please add your contact details and a short note, then try again.",
      },
      400,
    );
  }

  if (!isQuoteContact(contact)) {
    return json({ field: "contact" }, 400);
  }

  if (shareLink.length > 2048 || !isQuoteShareLink(shareLink)) {
    return json({ field: "shareLink" }, 400);
  }

  if (file && quoteFileError(file)) {
    return json({ field: "attachment" }, 400);
  }

  const { RESEND_API_KEY, QUOTE_FROM_EMAIL, QUOTE_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !QUOTE_FROM_EMAIL) {
    log("error", "configuration_error", {
      request_id: requestId,
      missing_api_key: !RESEND_API_KEY,
      missing_from_email: !QUOTE_FROM_EMAIL,
    });
    return json({ error: "Email service is temporarily unavailable." }, 503);
  }

  const lines = [
    "New project inquiry from Robinson PrintWorks",
    "",
    `Reply to: ${contact}`,
    "",
    "What they need help with:",
    details,
  ];

  if (shareLink) lines.push("", `Photo or model link: ${shareLink}`);
  if (campaign.length) lines.push("", "Campaign reference:", ...campaign);

  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    ? contact
    : undefined;

  try {
    const content = file && Buffer.from(await file.arrayBuffer());
    if (content && !matchesFileFormat(content, quoteFileExtension(file.name))) {
      return json({ field: "attachment" }, 400);
    }

    const resend = new Resend(RESEND_API_KEY);
    const { data, error } = await resend.emails.send(
      {
        from: QUOTE_FROM_EMAIL,
        to: [QUOTE_TO_EMAIL || "adam@adamrobinson.tech"],
        replyTo,
        subject: "3D Printing Inquiry",
        text: lines.join("\n"),
        ...(file && {
          attachments: [
            {
              filename: safeFilename(file.name),
              content,
              contentType: "application/octet-stream",
            },
          ],
        }),
      },
      { idempotencyKey: `quote/${requestId}` },
    );

    if (error) {
      log("error", "email_rejected", {
        request_id: requestId,
        error_name: error.name,
        status_code: error.statusCode,
      });
      return json({ error: "The quote email could not be sent." }, 502);
    }

    log("info", "email_accepted", {
      request_id: requestId,
      email_id: data.id,
    });
    return json({ ok: true, id: data.id });
  } catch (error) {
    log("error", "email_request_failed", {
      request_id: requestId,
      error_name: error instanceof Error ? error.name : "UnknownError",
    });
    return json({ error: "The quote email could not be sent." }, 502);
  }
}

export function GET() {
  return json({ error: "Method not allowed." }, 405);
}

// Limits are local to each warm instance. Vercel WAF can enforce a shared limit.
const uploadAttempts = new Map();
const uploadWindowMs = 10 * 60 * 1000;

function isUploadLimited(request) {
  const ip = request.headers.get("x-vercel-forwarded-for");
  if (!ip) return false;
  const now = Date.now();
  for (const [key, entry] of uploadAttempts) {
    if (entry.until <= now) uploadAttempts.delete(key);
  }
  const entry = uploadAttempts.get(ip);
  if (entry) return ++entry.count > 10;
  if (uploadAttempts.size >= 1024) return true;
  uploadAttempts.set(ip, { until: now + uploadWindowMs, count: 1 });
  return false;
}

function safeFilename(name) {
  const extension = quoteFileExtension(name);
  const stem = name.slice(0, -(extension.length + 1));
  const safeStem = stem.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 100);
  return (safeStem || "quote-attachment") + "." + extension;
}

function matchesFileFormat(content, extension) {
  const header = content.subarray(0, 1024);
  const text = header.toString("utf8");
  switch (extension) {
    case "jpeg":
    case "jpg":
      return header.subarray(0, 3).toString("hex") === "ffd8ff";
    case "png":
      return header.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    case "heic":
      return (
        header.toString("ascii", 4, 8) === "ftyp" &&
        /heic|heix|hevc|hevx|mif1|msf1/.test(header.toString("ascii", 8, 40))
      );
    case "3mf":
      return header.subarray(0, 4).toString("hex") === "504b0304";
    case "stl":
      return (
        (content.length >= 84 &&
          content.length === 84 + 50 * content.readUInt32LE(80)) ||
        /^\s*solid\b/i.test(text)
      );
    case "obj":
      return (
        !header.includes(0) &&
        /^\s*(?:#|v[ntp]?\s|f\s|o\s|g\s|mtllib\s|s\s)/m.test(text)
      );
    default:
      return false;
  }
}

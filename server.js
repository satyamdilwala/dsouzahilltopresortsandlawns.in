/**
 * D'Souza Hill Top Resorts and Lawns — Lightweight Static + Enquiry Server
 * Zero external npm dependencies (uses Node.js built-in modules only).
 *
 * Serves static HTML/CSS/JS/WebP files and handles POST /api/enquiry
 * by validating and persisting enquiries to data/enquiries.json
 * (and optionally forwarding to ENQUIRY_WEBHOOK_URL if configured).
 */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const ENQUIRIES_FILE = path.join(DATA_DIR, "enquiries.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function saveEnquiry(record) {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  let list = [];
  try {
    const raw = await fs.promises.readFile(ENQUIRIES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  list.push(record);
  await fs.promises.writeFile(ENQUIRIES_FILE, JSON.stringify(list, null, 2), "utf8");
}

async function forwardWebhook(record) {
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record)
    });
  } catch (err) {
    console.error("[Enquiry Webhook Error]", err.message);
  }
}

async function handleEnquiryPost(req, res) {
  try {
    const rawBody = await readRequestBody(req);
    const data = JSON.parse(rawBody || "{}");

    const fullName = String(data.fullName || "").trim();
    const mobile = String(data.mobile || "").trim();
    const enquiryType = String(data.enquiryType || "").trim();

    if (!fullName || !mobile || !enquiryType) {
      return sendJson(res, 400, {
        ok: false,
        error: "Full Name, Mobile Number, and Enquiry Type are required."
      });
    }

    if (mobile.replace(/\D/g, "").length < 10) {
      return sendJson(res, 400, {
        ok: false,
        error: "Please provide a valid 10-digit mobile number."
      });
    }

    const record = {
      id: `ENQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
      fullName,
      mobile,
      email: String(data.email || "").trim(),
      enquiryType,
      preferredDate: String(data.preferredDate || "").trim(),
      adults: data.adults === undefined ? "" : String(data.adults).trim(),
      children: data.children === undefined ? "" : String(data.children).trim(),
      accommodationRequired: String(data.accommodationRequired || "No").trim(),
      foodRequirement: String(data.foodRequirement || "Not Required").trim(),
      additionalRequirements: String(data.additionalRequirements || "").trim(),
      sourcePage: String(data.sourcePage || "/contact.html").trim()
    };

    await saveEnquiry(record);
    await forwardWebhook(record);

    return sendJson(res, 201, {
      ok: true,
      id: record.id,
      message: "Enquiry received and logged."
    });
  } catch (err) {
    return sendJson(res, 400, {
      ok: false,
      error: err.message || "Invalid enquiry payload."
    });
  }
}

function serveStaticFile(req, res) {
  const urlPath = (req.url || "/").split("?")[0];
  const requested = urlPath === "/" ? "/index.html" : urlPath;
  const safePath = path.normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const fullPath = path.join(ROOT_DIR, safePath);

  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  // Block direct public HTTP reads of private data directory
  if (fullPath.startsWith(DATA_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      return res.end("<h1>404 - Page Not Found</h1><p><a href='/index.html'>Return Home</a></p>");
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const cacheControl = ext === ".webp" || ext === ".css" || ext === ".js"
      ? "public, max-age=604800"
      : "no-cache";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": cacheControl
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "POST" && urlPath === "/api/enquiry") {
    return handleEnquiryPost(req, res);
  }

  if (req.method === "GET" || req.method === "HEAD") {
    return serveStaticFile(req, res);
  }

  res.writeHead(405, { "Content-Type": "text/plain" });
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`D'Souza Hill Top Resorts website running at http://localhost:${PORT}`);
});

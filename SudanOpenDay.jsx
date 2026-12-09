import React, { useState, useEffect, useRef, useMemo } from "react";

// ============================================================================
// اليوم السوداني المفتوح — الجمعية السودانية بمدينة بيزنسون (09/01/2027)
// ============================================================================

const STORAGE_KEY = "sdn_besancon_2027_registrations_v3";
const PENDING_OPS_KEY = "sdn_besancon_2027_pending_ops_v3";
const RECENT_OPS_KEY = "sdn_besancon_2027_recent_ops_v3";
const MY_REG_KEY = "sdn_besancon_2027_my_registration_v3";
const MY_REGS_KEY = "sdn_besancon_2027_my_registrations_v4";

const WA_TARGET = "33767747072";
const ARCHIVE_REL_URL = "./data/registrations.json";
const NTFY_TOPIC = "sdn-besancon-2027-e2f394a291529202";
const NTFY_BASE_URL = `https://ntfy.sh/${NTFY_TOPIC}`;

// Public RSA-OAEP-2048 key (encrypts attendee name & private comment before sync)
const RSA_PUB_SPKI_B64 =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwk9zJoEiTbPXQSQCXXtVaqDrOsriP3IQHrFhGQMUI/q7+Wddy99XP72NMUSdypxqM27PWLUvQ2B5HD2hqqPhzyuisbr9rv2SXcVja3XwPAtoC135SCF6c0g+198ibLg0JtmIhmepTFG98blHU9ufYnfOSbaXHc046Hu4Ff7yQbSJhs0xVGpWPqfCWncqYqXo6g4ZOFvbGQNz+cVc7RUQZsNX62Vj1lpJFLgeBBGXAKsuOshL8fu5hCZHd0rnvz08qvWSxWwHEGZBjzB9fumlIMdnIFYenHsk9PbRFXe0INRWhzAQ84trtpfiFJeGWYlU6tFmEJdrZmMLEK+47tFckQIDAQAB";

// AES-256-GCM PBKDF2-encrypted Admin bundle (no plaintext secret stored anywhere)
const ADMIN_ENC_SALT_B64 = "kiAnfILmHWcbeHPeLMZ22g==";
const ADMIN_ENC_IV_B64 = "AQUT351Ve0aQBVUK";
const ADMIN_ENC_BUNDLE_B64 =
  "CftazmXppN3KzO+h0uhZ6C72Icqo+ed93gqvcNGXej7Yz82DnK2e8JBJEAwBGyFv2HCUaQIaUfxJwYMab/s5C/EynzJ1SJ2YrED7v/SFvHywq/yM7GxRpu1UoZzGDJLluZJDYdwZaKeryaXXRscWf74FczUUxouAI/F2tp1K8vWSq54XvYUF5kVrokMw2RHOYfaeMI1cM+cq8C8BwF4cM0s3/dShfvBbpWRc8NlAegEWQxNcdxQuWXMh9QJMQb3dKFeCqZRAEk2RlzcVTgggGMIGSL3S/iGZr+LYMou8tpzLAwbaYFTtHsRw2nTxhY3N6s+fpifsMeWj8+z7E9P7twmV+1NCmBxeQiZZKDd1ZGTz5xS4mOAmVLo8vxRQwQf/BHy2baOf5IEI8sUFBvwbgUh6cj2kZHRtmfdbDAfG5Rcp0ItqJNvgnP/cndGvz0O6i2W5EXRv+dsrDk7vcBxRfU3Y06z3emeJQwK6Zubiq8+HEfueaKfo7AE2KNVVJXV4/EmX04YvcxK0vQ5zI9Fncbvj6tOBSBXihSXucHTKbvwR9U2wBaxNez3QnIuX8Fu/u3aIf86Gyxb+VPq74nOqc4FRvFnnmpr5pZkF3N//yG0km0LTgQKQtHUvLuo1uAUevDKL2ioTZvsuT86h4eiNjEtSmqGX2n7U4O2g3lz/RlGtpX7Cdi6sOMYhaAeE3XjFB6FJe1bpJFQJmMb6BWSB8J07ohWJOjA9/v9f2Bl4fhNl1nil/IP/qGC1h3jojgVRm7ETuX+egtr/BQpzAi8wylLmacm5rn4Q0FUyqzBlRefWthE1YhhQZTNjjh+EQUuumR4wQSKvTSm3h7CkhyuA/BHZnFbhoN1Wgfx8Qpzu6RgHIZL3SnagENnXpBGzvOjvob04kQREeBA07vbU5JrXuXxZgeSS4EkSyLI9F8qJlyyF8ntGGJy9YvmkO716uBBTUQEfOEbjQ2zk6Dty668WGAGE56Dqy8VDz+iwX7D+U377AR+JGJH6MGuWSnk8v34GlbjXpjXBafh+5pxmcH1r6IJDvfsNpw0SGYOqpXUgTxEQl3kHPFYTRekEW/Ufur4mOajVdjy1NaD4TxrWIzga20oQNat2exFvSy/L1ewxAaY4L6RDlcSH2q3BfreTrLrUbqYewRwEA8u7zwxBK+lN30WquAmgdOHD5brujuVakeAQ6J6T2AyuLe10YgGknojXOyIdvh8V8u83pUqz2b5AxWWHQJ303jqR+v/bCtLe3x9YaWw+buFPdWvfCHd34PdALe5uhZIMkIhaxNGjBwFPGlqEB9eH/zOZL3d89ZhiciKY7j8YubYmk6MmbwGmmuz9y3n6K0Oiok7vLMkumIlet1Z+g8x5C7AuLF5JBt0rhKOlF+dJHctgkx3+/MEBrhYHyoEv4wvxE60C9EKWM0/L+rP6wyEb4L4Lcm67dlNKflOj4Nr4zU2G87oUZiy0eUb/ODjdDykgB1YgjPKV9H72UTGzZtv1ZhvOXMPE+9fMIYkGkIqjJU+WR/Ji1T7+ag+RcZfDgdjARqszYY7JJ+pLzaMVOcFwOmmZ+Gx7f9xDwKdQSMUdr9j17nk5IQgvPLSqgJ2ete3Nmfw4I9Y/u74B52GAA59cBiAWH8VmcccU2uGDGoiGU9Tz3nSnM53PnxyS2DpwmWGNh3a7VPuhDdBVMdrkJFvce4s62Jah0OQQdm6Q4b0/cU/h5LDSR6pqYev2duhGIg5v3CRJG1bMgyG5X0IN1htIOHcFpBsL7cKvajJwhIDzW2Z/zZtF+KNeM4KIEybqAR2KyhDzwxxGXbbJmY5WDeKAK6WAB4aihCaKDliKpON9xc5fRtU/uXEt//WViF42Cz5awM3i0+USydrwgKosxiJ8uJrizFk7BSrQY4y3f/o8oHcwPFIBKGRriC9y8eu0CEmLvZXhJPaezIEt386AzPyrPkwM7Dh1dDUZXRH+wtoWmNB5Uh/qQryP76jBe8S1zRi0QgQ6cDnLQyVc66RTEQO+ZBYtAujTK/XATbsdOdhBz0veXaukIJxWZeuQQxLsG4HVJmL5GHjTIwqGExumExysrbxkmsuT8CMCWm3i4UFqTA2ISAI2S5b4I7n7oQGkRNcoq9CE8v+jmXBpfwG1SUEvFKUmviOADjYP6f8VmgOU63ULbtrtUrfcV9kMdKbJ8kGDaA5/ysu0aDlWAh/z9TLvsNYZw9XZuTb6qddaDETu5QHBLfh8I4H34nEtPemcTj7ankjc19xFw+2YX+QBT7qZLoFIZb0+rR11su9R5y7dQ7RNTQ==";

const ADMIN_TOKEN_SHA256 =
  "1d37c4c8dc3ea7da7adb6b43abd30a4ea4127a911ff28f867dec11dce17d3037";

const REGULAR_MAX_REGISTRATIONS = 5;
const REGULAR_MAX_ADULTS = 30;
const REGULAR_MAX_CHILDREN = 30;
const SYNC_CHANNEL_NAME = "sdn_besancon_2027_sync_v3";

const EVENT_DATE_ISO = "2027-01-09T12:00:00+01:00";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=SALLE+BATTANT+48+rue+Battant+Besancon";

// المكتب التنفيذي وأمانات الجمعية السودانية بمدينة بيزنسون
const EXECUTIVE_OFFICES = [
  { role: "رئيس الجمعية", name: "دكتور هيثم الطاهر", icon: "⭐", accent: "#D4AF37" },
  { role: "الأمين العام", name: "محمد عبده جابر", icon: "📋", accent: "#007229" },
  { role: "نائب الأمين العام", name: "مشاعر", icon: "📑", accent: "#059669" },
  { role: "الأمانة المالية", name: "معاوية مصطفى", icon: "💼", accent: "#D21034" },
  { role: "نائب الأمين المالي", name: "جمعة", icon: "🧾", accent: "#B91C1C" },
  { role: "أمانة الأنشطة", name: "محمد إسحاق", icon: "🎯", accent: "#1D4ED8" },
  { role: "أمانة الرياضة", name: "محمد كولي", icon: "⚽", accent: "#0F766E" },
  { role: "أمانة الإعلام", name: "رحمة الله باشر", icon: "📢", accent: "#B45309" },
  { role: "الأمانة الاجتماعية", name: "أماني ووليد محمد", icon: "🤝", accent: "#111315" },
];

// ============================================================================
// WebCrypto E2E Helpers (RSA-OAEP + PBKDF2 + AES-256-GCM)
// ============================================================================
function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function bytesToB64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function hasWebCrypto() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.crypto && window.crypto.subtle)
  );
}

let cachedPubKey = null;
async function getPublicKey() {
  if (cachedPubKey) return cachedPubKey;
  if (!hasWebCrypto()) return null;
  cachedPubKey = await window.crypto.subtle.importKey(
    "spki",
    b64ToBytes(RSA_PUB_SPKI_B64),
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"]
  );
  return cachedPubKey;
}

async function encryptPrivateFields(name, comment) {
  const payload = JSON.stringify({
    name: String(name || "").slice(0, 80),
    comment: String(comment || "").slice(0, 140),
  });
  if (!hasWebCrypto()) {
    throw new Error("secure_context_required");
  }
  const pubKey = await getPublicKey();
  const data = new TextEncoder().encode(payload);
  const enc = await window.crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    pubKey,
    data
  );
  return "rsa:" + bytesToB64(new Uint8Array(enc));
}

async function decryptPrivateFields(encStr, privKey) {
  if (!encStr || typeof encStr !== "string") return { name: "", comment: "" };
  try {
    if (encStr.startsWith("rsa:") && privKey && hasWebCrypto()) {
      const dec = await window.crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        privKey,
        b64ToBytes(encStr.slice(4))
      );
      const json = new TextDecoder().decode(dec);
      return JSON.parse(json);
    }
  } catch {
    // ignore decryption error
  }
  return { name: "", comment: "" };
}

async function unlockAdminCrypto(password) {
  if (!hasWebCrypto()) {
    throw new Error("secure_context_required");
  }
  const norm = String(password || "").trim().toLowerCase();
  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(norm),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: b64ToBytes(ADMIN_ENC_SALT_B64),
      iterations: 120000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const plainBuf = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: b64ToBytes(ADMIN_ENC_IV_B64) },
    aesKey,
    b64ToBytes(ADMIN_ENC_BUNDLE_B64)
  );
  const { privPkcs8, adminToken } = JSON.parse(
    new TextDecoder().decode(plainBuf)
  );
  const privKey = await window.crypto.subtle.importKey(
    "pkcs8",
    b64ToBytes(privPkcs8),
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["decrypt"]
  );
  return { privKey, adminToken };
}

async function sha256Hex(str) {
  if (!hasWebCrypto()) return "";
  const buf = await window.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(String(str || ""))
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Module-level cache for verified admin tokens (instant 0ms repeat checks)
const tokenVerifyCache = new Map();
async function isValidAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  if (tokenVerifyCache.has(token)) return tokenVerifyCache.get(token);
  const h = await sha256Hex(token);
  const ok = h === ADMIN_TOKEN_SHA256;
  tokenVerifyCache.set(token, ok);
  return ok;
}

function eventKey(ev) {
  return `${ev.op}|${ev.id}|${ev.ts || 0}`;
}

function mergeEventArrays(existing, incoming) {
  const map = new Map();
  for (const ev of existing || []) {
    if (ev && ev.op && ev.id) map.set(eventKey(ev), ev);
  }
  for (const ev of incoming || []) {
    if (ev && ev.op && ev.id) map.set(eventKey(ev), ev);
  }
  return Array.from(map.values());
}

function normalizeArabicDigits(str) {
  return String(str ?? "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}

// Normalize Arabic/Latin name for accurate triple-name duplicate detection
function normalizeNameForCompare(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // remove tashkeel & tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    // Unify common Sudanese/Arabic compound prefixes (e.g. "عبد الله" == "عبدالله")
    .replace(/(^|\s)عبد\s+ال/g, "$1عبدال")
    .replace(/\s+/g, " ")
    .trim();
}

// Returns normalized first 3 words when the name is triple (3+ words); "" otherwise
function getTripleNameKey(raw) {
  const norm = normalizeNameForCompare(raw);
  if (!norm) return "";
  const parts = norm.split(" ").filter(Boolean);
  if (parts.length < 3) return "";
  return parts.slice(0, 3).join(" ");
}

// Privacy-preserving one-way SHA-256 fingerprint of a normalized triple name
async function computeTripleNameHash(raw) {
  const tripleKey = getTripleNameKey(raw);
  if (!tripleKey) return "";
  return sha256Hex(`sdn2027:triple:${tripleKey}`);
}

function clampCount(raw, minVal, maxVal) {
  const parsed = parseInt(normalizeArabicDigits(raw), 10);
  const safe = Number.isFinite(parsed) ? parsed : minVal;
  const floored = Math.max(minVal, safe);
  return maxVal !== null && maxVal !== undefined ? Math.min(maxVal, floored) : floored;
}

// ============================================================================
// Deterministic Event-Log Reducer (idempotent, zero overwrites, zero data loss,
// triple-name duplicate guard & automatic 1..N renumbering on delete)
// ============================================================================
async function reduceEventLog(archiveObj, events) {
  const baseRegistrations = Array.isArray(archiveObj)
    ? archiveObj
    : archiveObj?.registrations || [];
  const map = new Map();
  const activeTripleHashes = new Map(); // th -> reg.id
  const deletedIds = new Set(
    Array.isArray(archiveObj?.deletedIds) ? archiveObj.deletedIds : []
  );
  let seqCounter = Number(archiveObj?.lastNumber) || 0;

  for (const r of baseRegistrations) {
    if (!r || !r.id) continue;
    map.set(r.id, { ...r });
    if (r.th) activeTripleHashes.set(r.th, r.id);
    if (Number(r.number) > seqCounter) seqCounter = Number(r.number);
  }

  // Deduplicate identical events before sorting
  const dedupMap = new Map();
  for (const ev of events || []) {
    if (!ev || !ev.op || !ev.id) continue;
    dedupMap.set(eventKey(ev), ev);
  }

  const sorted = Array.from(dedupMap.values()).sort(
    (a, b) => (a.ts || 0) - (b.ts || 0) || String(a.id).localeCompare(String(b.id))
  );

  // Verify admin tokens once (cached)
  const validTokens = new Set();
  for (const ev of sorted) {
    if (ev.at && !validTokens.has(ev.at)) {
      if (await isValidAdminToken(ev.at)) validTokens.add(ev.at);
    }
  }

  for (const ev of sorted) {
    if (ev.op === "delete" && validTokens.has(ev.at)) {
      deletedIds.add(ev.id);
    }
  }

  // Release triple-name hashes for any archived base records that were subsequently deleted
  for (const delId of deletedIds) {
    const existing = map.get(delId);
    if (existing) {
      if (existing.th && activeTripleHashes.get(existing.th) === delId) {
        activeTripleHashes.delete(existing.th);
      }
      map.delete(delId);
    }
  }

  for (const ev of sorted) {
    const isAdminOp = Boolean(ev.at && validTokens.has(ev.at));
    if (ev.op === "add") {
      if (!map.has(ev.id) && !deletedIds.has(ev.id)) {
        const th = typeof ev.th === "string" ? ev.th : "";
        // Reject duplicate triple name across all active registrations
        if (th && activeTripleHashes.has(th)) {
          continue;
        }
        seqCounter += 1;
        // Admin: unlimited (مفتوح) | Regular user: generous family count (up to 30)
        const maxAdults = isAdminOp ? null : REGULAR_MAX_ADULTS;
        const maxChildren = isAdminOp ? null : REGULAR_MAX_CHILDREN;
        const item = {
          id: ev.id,
          number: seqCounter,
          enc: ev.enc || "",
          ...(th ? { th } : {}),
          adults: clampCount(ev.adults, 1, maxAdults),
          children: clampCount(ev.children, 0, maxChildren),
          hasComment: Boolean(ev.hasComment),
          present: Boolean(ev.present && isAdminOp),
          checkedInAt:
            ev.present && isAdminOp
              ? ev.checkedInAt || new Date(ev.ts || Date.now()).toISOString()
              : null,
          eventPresent: Boolean(ev.eventPresent && isAdminOp),
          eventCheckedInAt:
            ev.eventPresent && isAdminOp
              ? ev.eventCheckedInAt || new Date(ev.ts || Date.now()).toISOString()
              : null,
          createdAt: new Date(ev.ts || Date.now()).toISOString(),
        };
        map.set(ev.id, item);
        if (th) activeTripleHashes.set(th, ev.id);
      }
    } else if (ev.op === "checkin") {
      const existing = map.get(ev.id);
      if (existing) {
        existing.present = Boolean(ev.present);
        existing.checkedInAt = ev.present
          ? ev.checkedInAt || new Date(ev.ts || Date.now()).toISOString()
          : null;
      }
    } else if (ev.op === "event_checkin" && isAdminOp) {
      const existing = map.get(ev.id);
      if (existing) {
        existing.eventPresent = Boolean(ev.eventPresent);
        existing.eventCheckedInAt = ev.eventPresent
          ? ev.eventCheckedInAt || new Date(ev.ts || Date.now()).toISOString()
          : null;
      }
    } else if (ev.op === "edit" && isAdminOp) {
      const existing = map.get(ev.id);
      if (existing) {
        const nextTh = typeof ev.th === "string" ? ev.th : undefined;
        // Reject rename if new triple name collides with another active registration
        if (
          nextTh &&
          activeTripleHashes.has(nextTh) &&
          activeTripleHashes.get(nextTh) !== ev.id
        ) {
          continue;
        }
        if (nextTh !== undefined) {
          if (existing.th && activeTripleHashes.get(existing.th) === ev.id) {
            activeTripleHashes.delete(existing.th);
          }
          if (nextTh) {
            existing.th = nextTh;
            activeTripleHashes.set(nextTh, ev.id);
          } else {
            delete existing.th;
          }
        }
        if (ev.enc) existing.enc = ev.enc;
        // Admin edit: unlimited (مفتوح)
        if (ev.adults !== undefined)
          existing.adults = clampCount(ev.adults, 1, null);
        if (ev.children !== undefined)
          existing.children = clampCount(ev.children, 0, null);
        if (ev.hasComment !== undefined) existing.hasComment = Boolean(ev.hasComment);
      }
    } else if (ev.op === "delete" && isAdminOp) {
      const existing = map.get(ev.id);
      if (existing && existing.th && activeTripleHashes.get(existing.th) === ev.id) {
        activeTripleHashes.delete(existing.th);
      }
      map.delete(ev.id);
      deletedIds.add(ev.id);
    }
  }

  // Automatically sort and renumber sequentially (1..N) so deleting any name leaves ZERO gaps
  const ordered = Array.from(map.values()).sort(
    (a, b) =>
      (Number(a.number) || 0) - (Number(b.number) || 0) ||
      String(a.createdAt || "").localeCompare(String(b.createdAt || "")) ||
      String(a.id).localeCompare(String(b.id))
  );
  const renumbered = ordered.map((item, idx) => ({
    ...item,
    number: idx + 1,
  }));

  return {
    registrations: renumbered,
    lastNumber: renumbered.length,
  };
}

// ============================================================================
// Sudan Flag SVG (direction: ltr so green hoist triangle is always accurate)
// ============================================================================
function SudanFlag({ width = 46, height = 30, wave = false, className = "" }) {
  return (
    <svg
      viewBox="0 0 90 60"
      width={width}
      height={height}
      className={`${wave ? "sdn-flag-wave" : ""} ${className}`}
      style={{
        direction: "ltr",
        borderRadius: 4,
        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
        flexShrink: 0,
        display: "inline-block",
      }}
      aria-label="علم السودان"
    >
      <rect x="0" y="0" width="90" height="20" fill="#D21034" />
      <rect x="0" y="20" width="90" height="20" fill="#FFFFFF" />
      <rect x="0" y="40" width="90" height="20" fill="#111315" />
      <polygon points="0,0 32,30 0,60" fill="#007229" />
    </svg>
  );
}

// ============================================================================
// WhatsApp SVG Icon
// ============================================================================
function WhatsAppIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M12.031 2C6.508 2 2.016 6.492 2.016 12.015c0 1.766.461 3.49 1.337 5.012L2 22l5.107-1.339a9.97 9.97 0 0 0 4.924 1.298h.004c5.522 0 10.015-4.492 10.015-10.015A9.956 9.956 0 0 0 19.12 4.93 9.95 9.95 0 0 0 12.031 2zm5.887 14.234c-.249.7-1.448 1.34-2.013 1.425-.513.077-1.179.109-1.904-.121-.44-.14-1.006-.328-1.727-.64-3.038-1.312-5.022-4.384-5.174-4.588-.152-.204-1.236-1.644-1.236-3.137 0-1.493.782-2.228 1.06-2.532.278-.304.606-.38.808-.38.202 0 .404.002.581.011.186.009.436-.071.682.52.253.608.859 2.1.935 2.252.076.152.126.329.025.533-.101.204-.152.329-.304.506-.152.177-.319.396-.455.532-.152.151-.31.315-.133.619.177.304.787 1.298 1.69 2.103 1.161 1.035 2.14 1.356 2.444 1.508.304.152.481.126.658-.076.177-.203.758-.885.96-1.189.202-.304.405-.253.682-.152.278.101 1.768.834 2.071.986.304.152.506.228.582.354.076.127.076.735-.173 1.435z" />
    </svg>
  );
}

// ============================================================================
// Telegram Photo-Spoiler Veil (blurred frosted color-cloud + twinkling star dust)
// ============================================================================
function TelegramPhotoSpoiler({ onClick, seed = 1, isAdmin = false, regNumber = null }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = 176;
    const height = 34;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    let s = (seed * 9301 + 49297) % 233280;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    // Soft blurred color blobs simulating Telegram's blurred photo spoiler surface
    const blobs = [
      { x: width * 0.2, y: height * 0.45, r: 34, color: "rgba(99, 102, 241, 0.55)", dx: 0.16, dy: 0.08 },
      { x: width * 0.55, y: height * 0.55, r: 38, color: "rgba(16, 185, 129, 0.45)", dx: -0.14, dy: 0.07 },
      { x: width * 0.82, y: height * 0.42, r: 32, color: "rgba(210, 16, 52, 0.42)", dx: 0.12, dy: -0.09 },
      { x: width * 0.4, y: height * 0.5, r: 30, color: "rgba(212, 175, 55, 0.38)", dx: -0.1, dy: -0.06 },
    ];

    // Dense sparkling white dust particles (Telegram media spoiler look)
    const particles = Array.from({ length: 105 }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: 0.55 + rand() * 1.35,
      vx: (rand() - 0.5) * 0.34,
      vy: (rand() - 0.5) * 0.28,
      phase: rand() * Math.PI * 2,
      speed: 0.045 + rand() * 0.075,
    }));

    let t = seed * 1.7;
    let rafId;

    const draw = () => {
      t += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Deep frosted glass background
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(0, 0, width, height);

      // Animated soft radial blurred color clouds (like a heavily blurred photo)
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const bx = b.x + Math.sin(t + i * 1.9) * 18;
        const by = b.y + Math.cos(t * 1.2 + i) * 7;
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, b.r);
        g.addColorStop(0, b.color);
        g.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Frosted translucent veil over blobs
      ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
      ctx.fillRect(0, 0, width, height);

      // Sparkling white Telegram photo-spoiler dust
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const alpha = 0.12 + 0.86 * Math.pow((Math.sin(p.phase) + 1) / 2, 1.5);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [seed]);

  const displayNum = regNumber ?? seed;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`sdn-tg-spoiler ${isAdmin ? "sdn-tg-spoiler-admin" : ""}`}
      title={
        isAdmin
          ? `اضغط لفتح اسم المسجل #${displayNum} فقط`
          : `الاسم مخفي — اضغط لإدخال كود الأدمن لفتح اسم المسجل #${displayNum} فقط`
      }
      aria-label={
        isAdmin
          ? `فتح اسم المسجل #${displayNum}`
          : `اسم مخفي رقم #${displayNum} — اضغط لفتحه بكود الأدمن`
      }
    >
      <canvas ref={canvasRef} className="sdn-tg-canvas" />
      <span className="sdn-tg-pill-overlay" aria-hidden="true">
        {isAdmin ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        )}
      </span>
    </button>
  );
}

// ============================================================================
// Kinetic Animated "R" <-> "Rahamtallah" Emblem (Pure JS Canvas + Morph Loop)
// ============================================================================
function AnimatedRahamtallahSignature() {
  const canvasRef = useRef(null);
  const boostRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = 230;
    const height = 74;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const cx = width / 2;
    const cy = height / 2;
    const sparks = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2,
      radiusX: 28 + (i % 4) * 16,
      radiusY: 18 + (i % 3) * 7,
      speed: (i % 2 === 0 ? 1 : -1) * (0.014 + (i % 5) * 0.004),
      size: 1.2 + (i % 3) * 0.65,
      color:
        i % 4 === 0
          ? "#D21034"
          : i % 4 === 1
          ? "#22C55E"
          : i % 4 === 2
          ? "#F5D061"
          : "#FFFFFF",
    }));

    let t = 0;
    let rafId;

    // Smooth ease helper
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const smooth = (v) => {
      const c = clamp01(v);
      return c * c * (3 - 2 * c);
    };

    const render = () => {
      t += 0.018 + boostRef.current * 0.04;
      boostRef.current *= 0.93;

      ctx.clearRect(0, 0, width, height);

      // 8-second cycle:
      // 0.0 -> 0.42 : Glowing kinetic "R" inside rotating Sudan ring
      // 0.42 -> 0.52 : Cross-fade to "Rahamtallah"
      // 0.52 -> 0.88 : Shimmering "Rahamtallah" appears clearly
      // 0.88 -> 1.00 : Cross-fade back to "R"
      const cycle = (t * 0.14) % 1;
      let rAlpha = 0;
      let wordAlpha = 0;

      if (cycle < 0.40) {
        rAlpha = 1;
        wordAlpha = 0;
      } else if (cycle < 0.52) {
        const p = smooth((cycle - 0.40) / 0.12);
        rAlpha = 1 - p;
        wordAlpha = p;
      } else if (cycle < 0.88) {
        rAlpha = 0;
        wordAlpha = 1;
      } else {
        const p = smooth((cycle - 0.88) / 0.12);
        rAlpha = p;
        wordAlpha = 1 - p;
      }

      // Orbiting kinetic sparks around whichever form is active
      for (const sp of sparks) {
        sp.angle += sp.speed * (1 + boostRef.current * 3);
        const rx = sp.radiusX * (0.55 + wordAlpha * 0.65);
        const ry = sp.radiusY;
        const x = cx + Math.cos(sp.angle) * rx;
        const y = cy + Math.sin(sp.angle) * ry;
        ctx.beginPath();
        ctx.arc(x, y, sp.size, 0, Math.PI * 2);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = 0.35 + 0.55 * ((Math.sin(t * 3 + sp.angle) + 1) / 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // PHASE 1: Animated Rotating "R" Emblem
      if (rAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = rAlpha;
        const scaleR = 0.85 + 0.15 * rAlpha + Math.sin(t * 2.5) * 0.045 + boostRef.current * 0.1;
        ctx.translate(cx, cy);
        ctx.scale(scaleR, scaleR);

        // Dark glowing emblem circle
        const bg = ctx.createRadialGradient(0, 0, 3, 0, 0, 32);
        bg.addColorStop(0, "#1E293B");
        bg.addColorStop(1, "#05070B");
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();

        // Rotating Sudan-colored arcs around R
        const arcColors = ["#D21034", "#FFFFFF", "#007229", "#D4AF37"];
        arcColors.forEach((col, idx) => {
          const st = t * 1.4 + idx * (Math.PI / 2);
          ctx.beginPath();
          ctx.arc(0, 0, 28, st, st + Math.PI / 3);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.3;
          ctx.lineCap = "round";
          ctx.stroke();
        });

        // Glowing kinetic Letter "R"
        const gradR = ctx.createLinearGradient(-12, -16, 14, 16);
        gradR.addColorStop(0, "#FFF7D6");
        gradR.addColorStop(0.5, "#F2C94C");
        gradR.addColorStop(0.8, "#D21034");
        gradR.addColorStop(1, "#22C55E");

        ctx.shadowColor = "rgba(242, 201, 76, 0.8)";
        ctx.shadowBlur = 12;
        ctx.font = "900 32px 'Cairo', 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = gradR;
        ctx.fillText("R", 0, 1);

        ctx.shadowBlur = 0;
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.strokeText("R", 0, 1);
        ctx.restore();
      }

      // PHASE 2: Appearing & Shimmering "Rahamtallah"
      if (wordAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = wordAlpha;
        const scaleW = 0.9 + 0.1 * wordAlpha;
        ctx.translate(cx, cy);
        ctx.scale(scaleW, scaleW);

        // Moving golden shimmer gradient across "Rahamtallah"
        const shimmerShift = Math.sin(t * 2.2) * 55;
        const gradW = ctx.createLinearGradient(-90 + shimmerShift, 0, 90 + shimmerShift, 0);
        gradW.addColorStop(0, "#FDE68A");
        gradW.addColorStop(0.35, "#FFFFFF");
        gradW.addColorStop(0.65, "#4ADE80");
        gradW.addColorStop(1, "#F5D061");

        ctx.shadowColor = "rgba(212, 175, 55, 0.65)";
        ctx.shadowBlur = 14;
        ctx.font = "900 24px 'Cairo', 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = gradW;
        ctx.fillText("Rahamtallah", 0, 1);

        // Subtle underline glow
        const lineW = 132 * wordAlpha;
        const ulGrad = ctx.createLinearGradient(-lineW / 2, 0, lineW / 2, 0);
        ulGrad.addColorStop(0, "rgba(210,16,52,0)");
        ulGrad.addColorStop(0.3, "#D21034");
        ulGrad.addColorStop(0.5, "#D4AF37");
        ulGrad.addColorStop(0.7, "#22C55E");
        ulGrad.addColorStop(1, "rgba(34,197,94,0)");
        ctx.shadowBlur = 0;
        ctx.fillStyle = ulGrad;
        ctx.fillRect(-lineW / 2, 18, lineW, 2);

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        boostRef.current = 1.6;
      }}
      onMouseEnter={() => {
        boostRef.current = 0.9;
      }}
      className="sdn-r-logo-btn"
      aria-label="Rahamtallah"
    >
      <canvas ref={canvasRef} style={{ width: 230, height: 74, display: "block" }} />
    </button>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================
function safeLoadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function buildDirectWhatsAppUrl(message) {
  return `https://wa.me/${WA_TARGET}?text=${encodeURIComponent(message)}`;
}

function buildWhatsAppShareUrl(message) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function formatArabicTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    });
  } catch {
    return "";
  }
}

// ============================================================================
// Memoized Style Sheet (mounted once — never re-reconciled on state changes)
// ============================================================================
const SudanStyles = React.memo(function SudanStyles() {
  return <style>{CSS_STYLES}</style>;
});

// ============================================================================
// Isolated Countdown Timer (1s tick only re-renders these 4 digits, not form!)
// ============================================================================
const CountdownTimer = React.memo(function CountdownTimer() {
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    started: false,
  });

  useEffect(() => {
    const target = new Date(EVENT_DATE_ISO).getTime();
    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, started: true });
        return;
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        started: false,
      });
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, []);

  if (countdown.started) {
    return <div className="sdn-live-now-badge">🎉 انطلقت الفعالية — مرحباً بكم!</div>;
  }

  return (
    <div className="sdn-countdown" aria-label="العد التنازلي للفعالية">
      <div className="sdn-cd-box">
        <strong>{countdown.days}</strong>
        <span>يوم</span>
      </div>
      <div className="sdn-cd-box">
        <strong>{String(countdown.hours).padStart(2, "0")}</strong>
        <span>ساعة</span>
      </div>
      <div className="sdn-cd-box">
        <strong>{String(countdown.minutes).padStart(2, "0")}</strong>
        <span>دقيقة</span>
      </div>
      <div className="sdn-cd-box">
        <strong>{String(countdown.seconds).padStart(2, "0")}</strong>
        <span>ثانية</span>
      </div>
    </div>
  );
});

// ============================================================================
// Rock-Solid Touch & Keyboard Number Stepper (Supports Unlimited Admin & Cap 5)
// ============================================================================
function NumberStepper({
  id,
  label,
  value,
  onChange,
  min = 0,
  max = null,
  limitBadge = "",
  incAriaLabel = "زيادة",
  decAriaLabel = "تقليل",
}) {
  const safeVal = clampCount(value, min, max);
  const [draft, setDraft] = useState(String(safeVal));

  useEffect(() => {
    setDraft(String(safeVal));
  }, [safeVal]);

  const atMin = safeVal <= min;
  const atMax = max !== null && safeVal >= max;

  const handleInc = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange((prev) => {
      const cur = clampCount(prev, min, max);
      return max !== null ? Math.min(max, cur + 1) : cur + 1;
    });
  };

  const handleDec = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange((prev) => {
      const cur = clampCount(prev, min, max);
      return Math.max(min, cur - 1);
    });
  };

  const handleInputChange = (e) => {
    const cleaned = normalizeArabicDigits(e.target.value).replace(/[^0-9]/g, "");
    setDraft(cleaned);
    if (cleaned === "") return;
    const num = parseInt(cleaned, 10);
    if (!Number.isFinite(num)) return;
    if (max !== null && num > max) {
      onChange(max);
      setDraft(String(max));
    } else if (num >= min) {
      onChange(num);
    }
  };

  const handleInputBlur = () => {
    const finalVal = clampCount(draft === "" ? min : draft, min, max);
    onChange(finalVal);
    setDraft(String(finalVal));
  };

  return (
    <div className="sdn-counter-box">
      <div className="sdn-counter-head">
        <label htmlFor={id}>{label}</label>
        {limitBadge && (
          <span
            className={`sdn-limit-chip ${
              max === null ? "sdn-limit-open" : "sdn-limit-cap"
            }`}
          >
            {limitBadge}
          </span>
        )}
      </div>
      <div className="sdn-stepper">
        <button
          type="button"
          onClick={handleInc}
          disabled={atMax}
          className="sdn-step-btn sdn-step-inc"
          aria-label={incAriaLabel}
          title={atMax ? `الحد الأقصى ${max}` : incAriaLabel}
        >
          +
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={draft}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onFocus={(e) => e.target.select()}
          className="sdn-step-input"
          aria-label={label}
        />
        <button
          type="button"
          onClick={handleDec}
          disabled={atMin}
          className="sdn-step-btn sdn-step-dec"
          aria-label={decAriaLabel}
          title={decAriaLabel}
        >
          −
        </button>
      </div>
      {atMax && max !== null && (
        <span className="sdn-counter-max-note">
          الحد الأقصى {max} (لإضافة أكثر تواصل مع الأدمن)
        </span>
      )}
    </div>
  );
}

// ============================================================================
// Main Component: SudanOpenDay
// ============================================================================
export default function SudanOpenDay() {
  // Persisted registrations
  const [registrations, setRegistrations] = useState(() =>
    safeLoadJSON(STORAGE_KEY, [])
  );
  // Current user's local registrations on this device (up to 5 for regular users; migrates legacy v3 single entry)
  const [myLocalRegs, setMyLocalRegs] = useState(() => {
    const list = safeLoadJSON(MY_REGS_KEY, null);
    const base = Array.isArray(list) ? list.filter((x) => x && x.id) : [];
    const legacy = safeLoadJSON(MY_REG_KEY, null);
    if (legacy && legacy.id && !base.some((x) => x.id === legacy.id)) {
      return [...base, legacy];
    }
    return base;
  });

  // Offline queue + 24h local event journal (guarantees edits survive instant refresh!)
  const pendingOpsRef = useRef(safeLoadJSON(PENDING_OPS_KEY, []));
  const recentLocalOpsRef = useRef(
    safeLoadJSON(RECENT_OPS_KEY, []).filter(
      (ev) => ev && Date.now() - (ev.ts || 0) < 24 * 60 * 60 * 1000
    )
  );

  const [syncState, setSyncState] = useState("جاري الاتصال اللحظي...");
  const [liveConnected, setLiveConnected] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState("");
  const [isSyncingNow, setIsSyncingNow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registration Form State
  const [nameInput, setNameInput] = useState("");
  const [adultsInput, setAdultsInput] = useState(1);
  const [childrenInput, setChildrenInput] = useState(0);
  const [commentInput, setCommentInput] = useState("");
  const [formError, setFormError] = useState("");
  const [justConfirmed, setJustConfirmed] = useState(false);

  // Admin State + Decrypted Cache + Per-Name Reveal Control
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCreds, setAdminCreds] = useState(null);
  const [decryptedMap, setDecryptedMap] = useState({});
  const [revealAllNames, setRevealAllNames] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [hiddenIds, setHiddenIds] = useState(() => new Set());
  const [pendingRevealTarget, setPendingRevealTarget] = useState(null);
  const [showPassModal, setShowPassModal] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  // Admin Filter & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all");

  // Admin Modals
  const [editingReg, setEditingReg] = useState(null);
  const [editName, setEditName] = useState("");
  const [editAdults, setEditAdults] = useState(1);
  const [editChildren, setEditChildren] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [editError, setEditError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualAdults, setManualAdults] = useState(1);
  const [manualChildren, setManualChildren] = useState(0);
  const [manualComment, setManualComment] = useState("");
  const [manualPresent, setManualPresent] = useState(true);
  const [manualError, setManualError] = useState("");

  const [showBackupModal, setShowBackupModal] = useState(false);
  const [toast, setToast] = useState(null);

  const archiveBaseRef = useRef({ registrations: [], lastNumber: 0, deletedIds: [] });
  const liveEventsRef = useRef([]);
  const recomputeSeqRef = useRef(0);
  const bcRef = useRef(null);
  const retryTimerRef = useRef(null);
  const [lastAssignedNum, setLastAssignedNum] = useState(0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // If admin locks out, keep regular user form values within [1..5] and [0..5]
  useEffect(() => {
    if (!isAdmin) {
      setAdultsInput((v) => clampCount(v, 1, REGULAR_MAX_ADULTS));
      setChildrenInput((v) => clampCount(v, 0, REGULAR_MAX_CHILDREN));
    }
  }, [isAdmin]);

  const markSyncedNow = (label = "متصل ومزامن لحظياً ⚡") => {
    setSyncState(label);
    try {
      setLastSyncTime(
        new Date().toLocaleTimeString("ar-EG", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch {
      // ignore
    }
  };

  const broadcastEvent = (ev) => {
    try {
      if (bcRef.current) {
        bcRef.current.postMessage({ type: "event", ev });
      }
    } catch {
      // ignore
    }
  };

  // Recompute merged state from archive + live cloud + local 24h journal + pending queue
  // Uses monotonic sequence guard so older async runs NEVER overwrite newer state
  const recomputeState = async () => {
    const seq = ++recomputeSeqRef.current;
    const combinedEvents = [
      ...liveEventsRef.current,
      ...recentLocalOpsRef.current,
      ...pendingOpsRef.current,
    ];
    const reduced = await reduceEventLog(archiveBaseRef.current, combinedEvents);
    if (seq !== recomputeSeqRef.current) return reduced.registrations;
    setRegistrations(reduced.registrations);
    setLastAssignedNum(reduced.lastNumber);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reduced.registrations));
    } catch {
      // ignore
    }
    return reduced.registrations;
  };

  const schedulePendingRetry = () => {
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    retryTimerRef.current = setTimeout(() => {
      retryTimerRef.current = null;
      if (pendingOpsRef.current.length > 0) {
        flushPendingOps();
      }
    }, 2500);
  };

  // Publish event to ntfy.sh + persist immediately in 24h local journal so refresh NEVER loses it
  const publishEvent = async (ev) => {
    // 1. Save immediately in local recent journal + pending queue + broadcast to other tabs
    recentLocalOpsRef.current = mergeEventArrays(recentLocalOpsRef.current, [ev]).filter(
      (item) => Date.now() - (item.ts || 0) < 24 * 60 * 60 * 1000
    );
    pendingOpsRef.current = mergeEventArrays(pendingOpsRef.current, [ev]);
    try {
      localStorage.setItem(RECENT_OPS_KEY, JSON.stringify(recentLocalOpsRef.current));
      localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(pendingOpsRef.current));
    } catch {
      // ignore
    }
    broadcastEvent(ev);
    await recomputeState();

    // 2. Push immediately to real-time cloud channel
    try {
      const res = await fetch(NTFY_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(ev),
      });
      if (res.ok) {
        liveEventsRef.current = mergeEventArrays(liveEventsRef.current, [ev]);
        pendingOpsRef.current = pendingOpsRef.current.filter(
          (p) => eventKey(p) !== eventKey(ev)
        );
        try {
          localStorage.setItem(
            PENDING_OPS_KEY,
            JSON.stringify(pendingOpsRef.current)
          );
        } catch {
          // ignore
        }
        setLiveConnected(true);
        markSyncedNow("متصل ومزامن لحظياً ⚡");
        return true;
      }
    } catch {
      // retry automatically
    }
    setSyncState("محفوظ محلياً (جاري إعادة المزامنة...)");
    schedulePendingRetry();
    return false;
  };

  const flushPendingOps = async () => {
    if (!pendingOpsRef.current.length) return;
    const queue = [...pendingOpsRef.current];
    const remaining = [];
    let pushedAny = false;
    for (const ev of queue) {
      try {
        const res = await fetch(NTFY_BASE_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(ev),
        });
        if (res.ok) {
          liveEventsRef.current = mergeEventArrays(liveEventsRef.current, [ev]);
          pushedAny = true;
        } else {
          remaining.push(ev);
        }
      } catch {
        remaining.push(ev);
      }
    }
    pendingOpsRef.current = remaining;
    try {
      localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(remaining));
    } catch {
      // ignore
    }
    if (pushedAny) {
      await recomputeState();
      setLiveConnected(true);
      markSyncedNow("متصل ومزامن لحظياً ⚡");
    }
    if (remaining.length > 0) {
      schedulePendingRetry();
    }
  };

  // Pull permanent relative archive (./data/registrations.json) + real-time cloud events
  const syncFromCloud = async (includeArchive = true, timeoutMs = 0) => {
    setIsSyncingNow(true);
    let controller = null;
    let timeoutId = null;
    if (timeoutMs > 0 && typeof AbortController !== "undefined") {
      controller = new AbortController();
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }
    const fetchOpts = controller
      ? { cache: "no-store", signal: controller.signal }
      : { cache: "no-store" };

    try {
      if (includeArchive) {
        try {
          const rArchive = await fetch(`${ARCHIVE_REL_URL}?t=${Date.now()}`, fetchOpts);
          if (rArchive.ok) {
            const fetched = await rArchive.json();
            if (fetched && Array.isArray(fetched.registrations)) {
              archiveBaseRef.current = {
                registrations: fetched.registrations,
                lastNumber: Number(fetched.lastNumber) || 0,
                deletedIds: Array.isArray(fetched.deletedIds)
                  ? fetched.deletedIds
                  : [],
              };
            }
          }
        } catch {
          // offline or local preview
        }
      }

      const rLive = await fetch(`${NTFY_BASE_URL}/json?poll=1&since=all`, fetchOpts);
      if (rLive.ok) {
        const ndjson = await rLive.text();
        const parsed = [];
        for (const line of ndjson.split("\n")) {
          if (!line.trim()) continue;
          try {
            const wrapper = JSON.parse(line);
            if (wrapper.event === "message" && wrapper.message) {
              const ev = JSON.parse(wrapper.message);
              if (ev && ev.op && ev.id) parsed.push(ev);
            }
          } catch {
            // ignore malformed
          }
        }
        // Merge (never wipe events just received over SSE or posted locally)
        liveEventsRef.current = mergeEventArrays(liveEventsRef.current, parsed);
      }

      await flushPendingOps();
      const latest = await recomputeState();
      setLiveConnected(true);
      markSyncedNow("متصل ومزامن لحظياً ⚡");
      return latest;
    } catch {
      const fallback = await recomputeState();
      setSyncState("وضع محلي (سيتم التزامن تلقائياً)");
      return fallback;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setIsSyncingNow(false);
    }
  };

  // Initial sync + auto-reconnecting real-time SSE stream + visibility/focus/BroadcastChannel sync
  useEffect(() => {
    let active = true;
    let es = null;
    let reconnectTimer = null;
    let hasConnectedOnce = false;

    const connectSSE = () => {
      if (!active || typeof EventSource === "undefined") return;
      if (es) {
        try {
          es.close();
        } catch {
          // ignore
        }
        es = null;
      }
      try {
        es = new EventSource(`${NTFY_BASE_URL}/sse`);
        es.onopen = () => {
          if (!active) return;
          setLiveConnected(true);
          markSyncedNow("متصل ومزامن لحظياً ⚡");
          if (hasConnectedOnce) {
            // Catch up immediately on any events missed while disconnected
            syncFromCloud(false);
          }
          hasConnectedOnce = true;
        };
        es.onmessage = async (msg) => {
          if (!active) return;
          try {
            const wrapper = JSON.parse(msg.data);
            if (wrapper.event === "message" && wrapper.message) {
              const ev = JSON.parse(wrapper.message);
              if (ev && ev.op && ev.id) {
                const k = eventKey(ev);
                const exists = liveEventsRef.current.some((x) => eventKey(x) === k);
                if (!exists) {
                  liveEventsRef.current = mergeEventArrays(liveEventsRef.current, [ev]);
                  broadcastEvent(ev);
                  await recomputeState();
                }
                setLiveConnected(true);
                markSyncedNow("متصل ومزامن لحظياً ⚡");
              }
            }
          } catch {
            // ignore
          }
        };
        es.onerror = () => {
          if (!active) return;
          setLiveConnected(false);
          setSyncState("جاري إعادة الاتصال اللحظي...");
          if (es) {
            try {
              es.close();
            } catch {
              // ignore
            }
            es = null;
          }
          if (!reconnectTimer) {
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              if (active) {
                connectSSE();
                syncFromCloud(false);
              }
            }, 3000);
          }
        };
      } catch {
        // fallback to interval polling
      }
    };

    // Instant same-device cross-tab synchronization via BroadcastChannel
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
        bcRef.current = bc;
        bc.onmessage = async (e) => {
          if (!active) return;
          const ev = e.data?.ev;
          if (ev && ev.op && ev.id) {
            liveEventsRef.current = mergeEventArrays(liveEventsRef.current, [ev]);
            await recomputeState();
            markSyncedNow("متصل ومزامن لحظياً ⚡");
          }
        };
      } catch {
        // ignore
      }
    }

    syncFromCloud(true);
    connectSSE();

    const wakeAndSync = () => {
      if (!active) return;
      if (!es || es.readyState === 2) {
        connectSSE();
      }
      syncFromCloud(false);
    };

    const onOnline = () => {
      if (!active) return;
      connectSSE();
      syncFromCloud(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        wakeAndSync();
      }
    };
    const onFocus = () => wakeAndSync();
    const onStorage = (e) => {
      if (e.key === RECENT_OPS_KEY || e.key === STORAGE_KEY || e.key === PENDING_OPS_KEY) {
        recentLocalOpsRef.current = safeLoadJSON(RECENT_OPS_KEY, []);
        pendingOpsRef.current = safeLoadJSON(PENDING_OPS_KEY, []);
        recomputeState();
      }
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);

    const pollIv = setInterval(() => {
      if (active && document.visibilityState !== "hidden") {
        syncFromCloud(false);
      }
    }, 8000);

    const archiveIv = setInterval(() => {
      if (active && document.visibilityState !== "hidden") {
        syncFromCloud(true);
      }
    }, 90000);

    return () => {
      active = false;
      if (es) es.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      if (bcRef.current) {
        try {
          bcRef.current.close();
        } catch {
          // ignore
        }
        bcRef.current = null;
      }
      window.removeEventListener("online", onOnline);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(pollIv);
      clearInterval(archiveIv);
    };
  }, []);

  // Decrypt entries whenever Admin is unlocked or list changes
  useEffect(() => {
    if (!isAdmin || !adminCreds) return;
    let cancelled = false;
    (async () => {
      const nextMap = { ...decryptedMap };
      let changed = false;
      for (const r of registrations) {
        const cacheKey = `${r.id}:${r.enc}`;
        if (!nextMap[cacheKey]) {
          const dec = await decryptPrivateFields(r.enc, adminCreds.privKey);
          nextMap[cacheKey] = dec;
          changed = true;
        }
      }
      if (!cancelled && changed) {
        setDecryptedMap(nextMap);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, adminCreds, registrations]);

  useEffect(() => {
    try {
      if (myLocalRegs.length > 0) {
        localStorage.setItem(MY_REGS_KEY, JSON.stringify(myLocalRegs));
      } else {
        localStorage.removeItem(MY_REGS_KEY);
      }
      localStorage.removeItem(MY_REG_KEY);
    } catch {
      // ignore
    }
  }, [myLocalRegs]);

  const nextNumber = useMemo(() => {
    return registrations.length + 1;
  }, [registrations]);

  // Checks whether a 3-part (triple) name already matches any active registration
  const findDuplicateTripleRegistration = async (
    candidateName,
    regsList = registrations,
    excludeId = null
  ) => {
    const tripleKey = getTripleNameKey(candidateName);
    if (!tripleKey) return null;
    const tripleHash = await computeTripleNameHash(candidateName);

    for (const r of regsList || []) {
      if (!r || !r.id || r.id === excludeId) continue;

      // 1. Privacy-preserving SHA-256 triple-name hash match (works for ALL users & devices)
      if (tripleHash && r.th && r.th === tripleHash) {
        return r;
      }

      // 2. Local device plaintext cache match
      const localMine = myLocalRegMap.get(r.id);
      if (localMine?.name && getTripleNameKey(localMine.name) === tripleKey) {
        return r;
      }

      // 3. Admin decrypted name match (also catches legacy records created before th existed)
      if (isAdmin && adminCreds?.privKey) {
        const cacheKey = `${r.id}:${r.enc}`;
        let dec = decryptedMap[cacheKey];
        if (!dec && r.enc) {
          dec = await decryptPrivateFields(r.enc, adminCreds.privKey);
        }
        if (dec?.name && getTripleNameKey(dec.name) === tripleKey) {
          return r;
        }
      }
    }
    return null;
  };

  const myLocalRegMap = useMemo(() => {
    const m = new Map();
    for (const item of myLocalRegs) {
      if (item && item.id) m.set(item.id, item);
    }
    return m;
  }, [myLocalRegs]);

  const myRegistrations = useMemo(() => {
    const result = [];
    for (const local of myLocalRegs) {
      if (!local?.id) continue;
      const found = registrations.find((r) => r.id === local.id);
      if (!found) continue;
      const dec = isAdmin ? decryptedMap[`${found.id}:${found.enc}`] : null;
      result.push({
        ...found,
        name: dec?.name || local.name || "مسجل",
        comment: dec?.comment ?? local.comment ?? "",
      });
    }
    return result;
  }, [registrations, myLocalRegs, isAdmin, decryptedMap]);

  const myRegCount = myRegistrations.length;
  const remainingRegularSlots = Math.max(0, REGULAR_MAX_REGISTRATIONS - myRegCount);
  const reachedRegularLimit = !isAdmin && myRegCount >= REGULAR_MAX_REGISTRATIONS;

  const getDecrypted = (reg) => {
    if (isAdmin) {
      const d = decryptedMap[`${reg.id}:${reg.enc}`];
      if (d) return d;
    }
    const localMine = myLocalRegMap.get(reg.id);
    if (localMine) {
      return { name: localMine.name, comment: localMine.comment || "" };
    }
    return { name: "", comment: "" };
  };

  const isRegRevealedByAdmin = (regId) =>
    isAdmin && (revealAllNames ? !hiddenIds.has(regId) : revealedIds.has(regId));

  const adminRevealedCount = useMemo(() => {
    if (!isAdmin) return 0;
    let count = 0;
    for (const r of registrations) {
      if (revealAllNames ? !hiddenIds.has(r.id) : revealedIds.has(r.id)) {
        count += 1;
      }
    }
    return count;
  }, [isAdmin, registrations, revealAllNames, revealedIds, hiddenIds]);

  const allNamesRevealed =
    isAdmin &&
    (registrations.length > 0
      ? adminRevealedCount === registrations.length
      : revealAllNames && hiddenIds.size === 0);

  const openAdminPassModal = (targetReg = null) => {
    setPassError("");
    setPendingRevealTarget(
      targetReg ? { id: targetReg.id, number: targetReg.number } : null
    );
    setShowPassModal(true);
  };

  const closeAdminPassModal = () => {
    setShowPassModal(false);
    setPendingRevealTarget(null);
    setPassError("");
  };

  const handleToggleRevealSingle = (reg) => {
    if (!isAdmin) {
      openAdminPassModal(reg);
      return;
    }
    const currentlyRevealed = isRegRevealedByAdmin(reg.id);
    if (revealAllNames) {
      setHiddenIds((prev) => {
        const next = new Set(prev);
        if (currentlyRevealed) next.add(reg.id);
        else next.delete(reg.id);
        return next;
      });
    } else {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        if (currentlyRevealed) next.delete(reg.id);
        else next.add(reg.id);
        return next;
      });
    }
  };

  const handleRevealAllNames = () => {
    if (!isAdmin) return;
    setRevealAllNames(true);
    setHiddenIds(new Set());
    setRevealedIds(new Set());
    showToast("تم فتح جميع الأسماء والتعليقات ✓");
  };

  const handleHideAllNames = () => {
    if (!isAdmin) return;
    setRevealAllNames(false);
    setRevealedIds(new Set());
    setHiddenIds(new Set());
    showToast("تم إخفاء جميع الأسماء — اضغط على أي اسم لفتحه بمفرده 🙈", "info");
  };

  const stats = useMemo(() => {
    let totalAdults = 0;
    let totalChildren = 0;
    let presentGroups = 0;
    let presentAdults = 0;
    let presentChildren = 0;
    let eventPresentGroups = 0;
    let eventPresentAdults = 0;
    let eventPresentChildren = 0;
    let withComments = 0;

    for (const r of registrations) {
      const a = Number(r.adults) || 0;
      const c = Number(r.children) || 0;
      totalAdults += a;
      totalChildren += c;
      if (r.hasComment) withComments += 1;
      if (r.present) {
        presentGroups += 1;
        presentAdults += a;
        presentChildren += c;
      }
      if (r.eventPresent) {
        eventPresentGroups += 1;
        eventPresentAdults += a;
        eventPresentChildren += c;
      }
    }

    const totalGroups = registrations.length;
    const totalPeople = totalAdults + totalChildren;
    const presentPeople = presentAdults + presentChildren;
    const absentGroups = totalGroups - presentGroups;
    const absentPeople = totalPeople - presentPeople;
    const presentPercent =
      totalPeople > 0 ? Math.round((presentPeople / totalPeople) * 100) : 0;

    const eventPresentPeople = eventPresentAdults + eventPresentChildren;
    const eventAbsentGroups = totalGroups - eventPresentGroups;
    const eventAbsentPeople = totalPeople - eventPresentPeople;
    const eventPresentPercent =
      totalPeople > 0 ? Math.round((eventPresentPeople / totalPeople) * 100) : 0;

    return {
      totalGroups,
      totalAdults,
      totalChildren,
      totalPeople,
      presentGroups,
      presentAdults,
      presentChildren,
      presentPeople,
      absentGroups,
      absentPeople,
      presentPercent,
      eventPresentGroups,
      eventPresentAdults,
      eventPresentChildren,
      eventPresentPeople,
      eventAbsentGroups,
      eventAbsentPeople,
      eventPresentPercent,
      withComments,
    };
  }, [registrations]);

  const displayedRegistrations = useMemo(() => {
    return registrations.filter((r) => {
      if (isAdmin) {
        const dec = getDecrypted(r);
        if (filterMode === "present" && !r.present) return false;
        if (filterMode === "absent" && r.present) return false;
        if (filterMode === "event_present" && !r.eventPresent) return false;
        if (filterMode === "event_absent" && r.eventPresent) return false;
        if (filterMode === "commented" && !(r.hasComment || dec.comment?.trim()))
          return false;

        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          const matchName = (dec.name || "").toLowerCase().includes(q);
          const matchNum =
            String(r.number) === q || `#${r.number}`.includes(q);
          const matchComment = (dec.comment || "").toLowerCase().includes(q);
          if (!matchName && !matchNum && !matchComment) return false;
        }
      }
      return true;
    });
  }, [registrations, isAdmin, filterMode, searchQuery, decryptedMap]);

  // Ordered, compact list dedicated exclusively to printing (ordered strictly by registration number)
  const printRegistrations = useMemo(() => {
    const items = displayedRegistrations.map((reg) => {
      const dec = getDecrypted(reg);
      const isMine = myLocalRegMap.has(reg.id);
      const canSeeName = isAdmin || isMine;
      const displayName = canSeeName
        ? (dec.name || "").trim()
        : `مسجل #${reg.number}`;
      return {
        reg,
        displayName,
        comment: isAdmin && dec.comment ? dec.comment.trim() : "",
        adults: Number(reg.adults) || 0,
        children: Number(reg.children) || 0,
        total: (Number(reg.adults) || 0) + (Number(reg.children) || 0),
      };
    });

    items.sort(
      (a, b) => (Number(a.reg.number) || 0) - (Number(b.reg.number) || 0)
    );

    return items;
  }, [displayedRegistrations, isAdmin, decryptedMap, myLocalRegMap]);

  const printTotals = useMemo(() => {
    let adults = 0;
    let children = 0;
    for (const item of printRegistrations) {
      adults += item.adults;
      children += item.children;
    }
    return {
      groups: printRegistrations.length,
      adults,
      children,
      people: adults + children,
    };
  }, [printRegistrations]);

  const printFilterLabel =
    filterMode === "present"
      ? "تأكيد الحضور فقط"
      : filterMode === "absent"
      ? "غير المؤكدين فقط"
      : filterMode === "event_present"
      ? "حضور الفعالية فقط"
      : filterMode === "event_absent"
      ? "غياب الفعالية فقط"
      : filterMode === "commented"
      ? "ذوو التعليقات فقط"
      : "جميع المسجلين";

  const handleConfirmRegistration = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError("");

    const isAdminSubmit = Boolean(isAdmin && adminCreds?.adminToken);
    if (!isAdminSubmit && myRegCount >= REGULAR_MAX_REGISTRATIONS) {
      setFormError(
        `لقد وصلت للحد الأقصى للتسجيل من هذا الجهاز (${REGULAR_MAX_REGISTRATIONS} أشخاص). لتسجيل المزيد تواصل مع الإدارة.`
      );
      return;
    }

    const cleanName = nameInput.trim();
    if (cleanName.length < 2) {
      setFormError("يرجى كتابة الاسم الكامل بشكل صحيح لتأكيد الحضور.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Quick pre-sync (capped at 3.5s so slow networks never stall registration)
      const freshRegs = (await syncFromCloud(false, 3500)) || registrations;

      // Prevent duplicate registration if triple (3-part) name matches an already registered name
      const duplicate = await findDuplicateTripleRegistration(cleanName, freshRegs);
      if (duplicate) {
        setFormError(
          isAdminSubmit
            ? `هذا الاسم الثلاثي مسجل مسبقاً في القائمة (رقم #${duplicate.number}) — لا يمكن تكرار حفظه.`
            : "هذا الاسم الثلاثي مسجل مسبقاً في القائمة — لا يمكن تكرار التسجيل."
        );
        return;
      }

      const maxAdults = isAdminSubmit ? null : REGULAR_MAX_ADULTS;
      const maxChildren = isAdminSubmit ? null : REGULAR_MAX_CHILDREN;
      const adults = clampCount(adultsInput, 1, maxAdults);
      const children = clampCount(childrenInput, 0, maxChildren);
      const comment = commentInput.trim();
      const id = `sdn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const enc = await encryptPrivateFields(cleanName, comment);
      const th = await computeTripleNameHash(cleanName);

      const ev = {
        op: "add",
        id,
        enc,
        ...(th ? { th } : {}),
        adults,
        children,
        hasComment: Boolean(comment),
        ts: Date.now(),
        ...(isAdminSubmit ? { at: adminCreds.adminToken } : {}),
      };

      if (!isAdminSubmit) {
        setMyLocalRegs((prev) => [...prev, { id, name: cleanName, comment }]);
      }
      await publishEvent(ev);

      setNameInput("");
      setAdultsInput(1);
      setChildrenInput(0);
      setCommentInput("");
      setJustConfirmed(true);
      const nextCount = myRegCount + 1;
      showToast(
        isAdminSubmit
          ? "تم تسجيل الشخص بنجاح ومزامنته لحظياً (صلاحية الأدمن المفتوحة) ✓"
          : nextCount < REGULAR_MAX_REGISTRATIONS
          ? `تم تأكيد التسجيل (${nextCount}/${REGULAR_MAX_REGISTRATIONS}) ومزامنته لحظياً! يمكنك تسجيل ${
              REGULAR_MAX_REGISTRATIONS - nextCount
            } آخرين 🇸🇩`
          : `تم تأكيد التسجيل (${REGULAR_MAX_REGISTRATIONS}/${REGULAR_MAX_REGISTRATIONS}) وحفظه ومزامنته لحظياً بنجاح! 🇸🇩`
      );
    } catch {
      setFormError("يرجى فتح الرابط عبر المتصفح (HTTPS) لإتمام التسجيل المشفّر.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    if (unlocking) return;
    setPassError("");
    setUnlocking(true);
    try {
      const creds = await unlockAdminCrypto(passInput);
      setAdminCreds(creds);
      setIsAdmin(true);
      setRevealAllNames(false);
      setHiddenIds(new Set());
      if (pendingRevealTarget?.id) {
        setRevealedIds(new Set([pendingRevealTarget.id]));
        showToast(
          `تم فتح الاسم #${pendingRevealTarget.number} فقط — بقية الأسماء مخفية حتى تضغط «فتح جميع الأسماء» ✓`
        );
      } else {
        setRevealedIds(new Set());
        showToast(
          "تم دخول الأدمن — الأسماء مخفية؛ اضغط على أي اسم لفتحه بمفرده أو اضغط «فتح جميع الأسماء» ✓"
        );
      }
      setPendingRevealTarget(null);
      setShowPassModal(false);
      setPassInput("");
    } catch {
      setPassError("كود الأدمن غير صحيح، حاول مرة أخرى.");
    } finally {
      setUnlocking(false);
    }
  };

  const handleAdminLock = () => {
    setIsAdmin(false);
    setAdminCreds(null);
    setDecryptedMap({});
    setRevealAllNames(false);
    setRevealedIds(new Set());
    setHiddenIds(new Set());
    setPendingRevealTarget(null);
    setSearchQuery("");
    setFilterMode("all");
    showToast("تم قفل وضع الأدمن وإخفاء جميع الأسماء 🔒", "info");
  };

  const handleTogglePresent = async (reg) => {
    const nextPresent = !reg.present;
    const ev = {
      op: "checkin",
      id: reg.id,
      present: nextPresent,
      checkedInAt: nextPresent ? new Date().toISOString() : null,
      ts: Date.now(),
      ...(isAdmin && adminCreds?.adminToken ? { at: adminCreds.adminToken } : {}),
    };
    await publishEvent(ev);
  };

  const handleToggleEventPresent = async (reg) => {
    if (!isAdmin || !adminCreds) return;
    const nextEventPresent = !reg.eventPresent;
    const ev = {
      op: "event_checkin",
      id: reg.id,
      eventPresent: nextEventPresent,
      eventCheckedInAt: nextEventPresent ? new Date().toISOString() : null,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
  };

  const openEditModal = (reg) => {
    if (!isAdmin) return;
    const dec = getDecrypted(reg);
    setEditingReg(reg);
    setEditName(dec.name || "");
    setEditAdults(reg.adults);
    setEditChildren(reg.children);
    setEditComment(dec.comment || "");
    setEditError("");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!isAdmin || !adminCreds || !editingReg) return;
    setEditError("");
    const clean = editName.trim();
    if (clean.length < 2) {
      setEditError("يرجى كتابة الاسم بشكل صحيح.");
      return;
    }

    const duplicate = await findDuplicateTripleRegistration(
      clean,
      registrations,
      editingReg.id
    );
    if (duplicate) {
      setEditError(
        `هذا الاسم الثلاثي مطابق لمسجل آخر (رقم #${duplicate.number}) — لا يمكن تكرار حفظه.`
      );
      return;
    }

    const enc = await encryptPrivateFields(clean, editComment.trim());
    const th = await computeTripleNameHash(clean);
    const ev = {
      op: "edit",
      id: editingReg.id,
      enc,
      th,
      adults: clampCount(editAdults, 1, null),
      children: clampCount(editChildren, 0, null),
      hasComment: Boolean(editComment.trim()),
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    setEditingReg(null);
    setEditError("");
    showToast("تم حفظ التعديلات ومزامنتها مباشرة ✓");
  };

  const handleDeleteReg = async (reg) => {
    if (!isAdmin || !adminCreds) return;
    const dec = getDecrypted(reg);
    const labelSuffix =
      isRegRevealedByAdmin(reg.id) && dec.name ? ` (${dec.name})` : "";
    const ok = window.confirm(
      `هل أنت متأكد من حذف تسجيل رقم #${reg.number}${labelSuffix}؟ سيتم إعادة ترتيب الأرقام تلقائياً بعد الحذف.`
    );
    if (!ok) return;
    const ev = {
      op: "delete",
      id: reg.id,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    setMyLocalRegs((prev) => prev.filter((x) => x.id !== reg.id));
    showToast(`تم حذف التسجيل #${reg.number} وإعادة ترتيب الأرقام تلقائياً ✓`, "info");
  };

  const handleManualAdd = async (e) => {
    e.preventDefault();
    if (!isAdmin || !adminCreds) return;
    setManualError("");
    const clean = manualName.trim();
    if (clean.length < 2) {
      setManualError("يرجى كتابة الاسم بشكل صحيح.");
      return;
    }

    const freshRegs = (await syncFromCloud(false, 2500)) || registrations;
    const duplicate = await findDuplicateTripleRegistration(clean, freshRegs);
    if (duplicate) {
      setManualError(
        `هذا الاسم الثلاثي مسجل مسبقاً في القائمة (رقم #${duplicate.number}) — لا يمكن تكرار حفظه.`
      );
      return;
    }

    const id = `sdn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const enc = await encryptPrivateFields(clean, manualComment.trim());
    const th = await computeTripleNameHash(clean);
    const ev = {
      op: "add",
      id,
      enc,
      ...(th ? { th } : {}),
      adults: clampCount(manualAdults, 1, null),
      children: clampCount(manualChildren, 0, null),
      hasComment: Boolean(manualComment.trim()),
      present: manualPresent,
      checkedInAt: manualPresent ? new Date().toISOString() : null,
      eventPresent: manualPresent,
      eventCheckedInAt: manualPresent ? new Date().toISOString() : null,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    setManualName("");
    setManualAdults(1);
    setManualChildren(0);
    setManualComment("");
    setManualPresent(true);
    setManualError("");
    setShowAddModal(false);
    showToast("تمت إضافة الحضور ومزامنته بنجاح ✓");
  };

  const handleCopyReport = async () => {
    const lines = [
      "🇸🇩 *تقرير حضور اليوم السوداني المفتوح - بيزنسون*",
      "📅 السبت 9 يناير 2027 | SALLE BATTANT",
      "━━━━━━━━━━━━━━━━━━",
      `📝 إجمالي المسجلين: ${stats.totalGroups} تسجيل (${stats.totalPeople} فرد: ${stats.totalAdults} بالغ + ${stats.totalChildren} طفل)`,
      `🔵 تأكيد الحضور (كوش التأكيد): ${stats.presentGroups} تسجيل (${stats.presentPeople} فرد) — ${stats.presentPercent}%`,
      `🟢 حضور يوم الفعالية (كوش يوم الفعالية): ${stats.eventPresentGroups} تسجيل (${stats.eventPresentPeople} فرد) — ${stats.eventPresentPercent}%`,
      `⏳ غياب يوم الفعالية: ${stats.eventAbsentGroups} تسجيل (${stats.eventAbsentPeople} فرد)`,
      "━━━━━━━━━━━━━━━━━━",
      "*قائمة المسجلين (تأكيد | فعالية):*",
      ...registrations.map((r) => {
        const d = getDecrypted(r);
        return `${r.present ? "🔵" : "⬜"}${r.eventPresent ? "✅" : "⬜"} #${r.number} - ${
          d.name || "—"
        } (بالغين: ${r.adults}، أطفال: ${r.children})${
          d.comment ? ` — 📝 ${d.comment}` : ""
        }`;
      }),
    ];
    const reportText = lines.join("\n");
    try {
      await navigator.clipboard.writeText(reportText);
      showToast("تم نسخ التقرير الكامل — جاهز للصق في واتساب 📋");
    } catch {
      window.open(buildDirectWhatsAppUrl(reportText), "_blank");
    }
  };

  const handleExportBackup = () => {
    const exportData = registrations.map((r) => {
      const d = getDecrypted(r);
      return {
        number: r.number,
        name: d.name || "",
        adults: r.adults,
        children: r.children,
        comment: d.comment || "",
        attendanceConfirmed: Boolean(r.present),
        checkedInAt: r.checkedInAt,
        eventDayPresent: Boolean(r.eventPresent),
        eventCheckedInAt: r.eventCheckedInAt,
        createdAt: r.createdAt,
      };
    });
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sudan-open-day-besancon-2027-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تنزيل نسخة احتياطية كاملة (JSON) 💾");
  };

  // Share the actual page itself (Web Share API with page URL / file, fallback to WhatsApp with URL)
  const handleSharePage = async () => {
    const isHttp =
      typeof window !== "undefined" && window.location.protocol.startsWith("http");
    const pageUrl = isHttp ? window.location.href.split("#")[0] : "";
    const shareTitle = "اليوم السوداني المفتوح";
    const shareText = `🇸🇩 اليوم السوداني المفتوح — الجمعية السودانية بمدينة بيزنسون (السبت 9 يناير 2027 | SALLE BATTANT) — اضغط على الرابط لتأكيد حضورك:`;

    // 1. Native Web Share API (shares the page URL card directly to WhatsApp/apps on Android & iOS)
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        if (pageUrl) {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: pageUrl,
          });
          return;
        }
        // If opened as a local HTML file, share the HTML file itself!
        if (navigator.canShare) {
          const htmlBlob = new Blob([document.documentElement.outerHTML], {
            type: "text/html",
          });
          const htmlFile = new File([htmlBlob], "SudanOpenDay.html", {
            type: "text/html",
          });
          if (navigator.canShare({ files: [htmlFile] })) {
            await navigator.share({
              title: shareTitle,
              text: shareText,
              files: [htmlFile],
            });
            return;
          }
        }
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // 2. Fallback: copy URL + open WhatsApp share with the page link
    const fullMsg = pageUrl ? `${shareText}\n${pageUrl}` : shareText;
    if (pageUrl && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(pageUrl);
        showToast("تم نسخ رابط الصفحة — جاري فتح المشاركة 🔗");
      } catch {
        // ignore
      }
    }
    window.open(buildWhatsAppShareUrl(fullMsg), "_blank", "noopener,noreferrer");
  };

  const generalWhatsAppMsg =
    "السلام عليكم، أود التواصل بخصوص تأكيد أو تعديل الحضور لفعالية اليوم السوداني المفتوح بمدينة بيزنسون (09/01/2027).";

  const buildModifyWhatsAppMsg = (reg) =>
    reg
      ? `السلام عليكم،\nلقد أكدت حضوري في فعالية *اليوم السوداني المفتوح - بيزنسون*:\n• رقم التسجيل: #${
          reg.number
        }\n• الاسم: ${reg.name}\n• عدد البالغين: ${reg.adults}\n• عدد الأطفال: ${
          reg.children
        }\n\nأرغب في طلب تعديل / استفسار حول هذا التسجيل.`
      : generalWhatsAppMsg;

  const myModifyWhatsAppMsg = myRegistrations.length
    ? buildModifyWhatsAppMsg(myRegistrations[myRegistrations.length - 1])
    : generalWhatsAppMsg;

  return (
    <div dir="rtl" className="sdn-root">
      <SudanStyles />

      {/* Top Sudan Flag Tricolor Ribbon */}
      <div className="sdn-top-ribbon" aria-hidden="true">
        <span style={{ background: "#D21034" }} />
        <span style={{ background: "#FFFFFF" }} />
        <span style={{ background: "#111315" }} />
        <span style={{ background: "#007229" }} />
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`sdn-toast sdn-toast-${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}

      {/* ================================================================ */}
      {/* HERO HEADER                                                      */}
      {/* ================================================================ */}
      <header className="sdn-hero">
        <div className="sdn-hero-pattern" aria-hidden="true" />
        <div className="sdn-container sdn-hero-inner">
          <div className="sdn-topbar">
            <div className="sdn-assoc-pill">
              <SudanFlag width={28} height={19} />
              <span>الجمعية السودانية بمدينة بيزنسون</span>
            </div>

            {isAdmin ? (
              <button
                type="button"
                onClick={handleAdminLock}
                className="sdn-admin-pill sdn-admin-pill-active"
              >
                🔓 وضع الأدمن نشط — قفل
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAdminPassModal(null)}
                className="sdn-admin-pill"
              >
                🔐 دخول الأدمن
              </button>
            )}
          </div>

          <div className="sdn-flags-stage">
            <SudanFlag width={58} height={38} wave />
            <div className="sdn-open-invite-badge">✨ الدعوة عامة ✨</div>
            <SudanFlag width={58} height={38} wave />
          </div>

          <h1 className="sdn-main-title">اليوم السوداني المفتوح</h1>

          <p className="sdn-tagline">يوم يجمعنا كلّنا... أهلاً وأحباباً</p>

          {/* Isolated Countdown Timer (ticks every second without re-rendering the form) */}
          <CountdownTimer />

          {/* Quick Jump + Native Share Page Button */}
          <div className="sdn-hero-actions">
            <a href="#register-section" className="sdn-btn sdn-btn-primary">
              ✍️{" "}
              {reachedRegularLimit
                ? `عرض تسجيلاتك (${myRegCount}/${REGULAR_MAX_REGISTRATIONS})`
                : myRegCount > 0 && !isAdmin
                ? `سجّل شخصاً آخر (${myRegCount}/${REGULAR_MAX_REGISTRATIONS})`
                : "سجّل حضورك الآن"}
            </a>
            <button
              type="button"
              onClick={handleSharePage}
              className="sdn-btn sdn-btn-whatsapp-outline"
            >
              <WhatsAppIcon size={18} />
              <span>مشاركة الصفحة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="sdn-container sdn-main">
        {/* ================================================================ */}
        {/* DATE, TIME & VENUE CARDS                                         */}
        {/* ================================================================ */}
        <section className="sdn-section" aria-label="تفاصيل الموعد والمكان">
          <div className="sdn-info-grid">
            <div className="sdn-info-card">
              <div className="sdn-info-icon" style={{ background: "#FEF2F2", color: "#D21034" }}>
                📅
              </div>
              <div>
                <div className="sdn-info-label">التاريخ</div>
                <div className="sdn-info-value">السبت 9 يناير 2027</div>
                <div className="sdn-info-sub" dir="ltr">
                  09/01/2027
                </div>
              </div>
            </div>

            <div className="sdn-info-card">
              <div className="sdn-info-icon" style={{ background: "#ECFDF5", color: "#007229" }}>
                ⏰
              </div>
              <div>
                <div className="sdn-info-label">الوقت</div>
                <div className="sdn-info-value">من 12 ظهراً حتى 10 مساءً</div>
                <div className="sdn-info-sub" dir="ltr">
                  12:00 - 22:00
                </div>
              </div>
            </div>

            <div className="sdn-info-card sdn-info-card-wide">
              <div className="sdn-info-icon" style={{ background: "#FEFCE8", color: "#A16207" }}>
                📍
              </div>
              <div style={{ flex: 1 }}>
                <div className="sdn-info-label">المكان</div>
                <div className="sdn-info-value" dir="ltr" style={{ textAlign: "right" }}>
                  SALLE BATTANT — 48 rue Battant - Besançon
                </div>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sdn-map-link"
                >
                  🗺️ فتح الموقع في خرائط قوقل ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* REGISTRATION & ATTENDANCE CONFIRMATION SECTION                   */}
        {/* ================================================================ */}
        <section id="register-section" className="sdn-section">
          <div className="sdn-card sdn-register-card">
            <div className="sdn-register-header">
              <div>
                <h2 className="sdn-register-title">تأكيد الحضور وتسجيل العائلة</h2>
                <p className="sdn-register-subtitle">
                  {isAdmin
                    ? "🔓 صلاحية الأدمن نشطة: يمكنك تسجيل أي عدد من الأشخاص بحرية تامة (مفتوح)."
                    : `بضغطة بسيطة سجّل حضورك أو سجّل حتى ${REGULAR_MAX_REGISTRATIONS} أشخاص من هذا الجهاز مع حفظ ومزامنة لحظية.`}
                </p>
              </div>

              {!reachedRegularLimit && (
                <div className="sdn-next-num-box" aria-live="polite">
                  <span className="sdn-next-num-label">الرقم التلقائي القادم</span>
                  <strong className="sdn-next-num-val">#{nextNumber}</strong>
                </div>
              )}
            </div>

            {/* Quota Status Strip: Admin Open vs Regular up to 5 registrations */}
            <div className={`sdn-quota-bar ${isAdmin ? "sdn-quota-admin" : reachedRegularLimit ? "sdn-quota-full" : ""}`}>
              {isAdmin ? (
                <span>🔓 وضع الأدمن: تسجيل مفتوح لأي عدد من الأشخاص (بدون حد أقصى)</span>
              ) : reachedRegularLimit ? (
                <span>
                  🔒 تم تسجيل <strong>{myRegCount} من {REGULAR_MAX_REGISTRATIONS}</strong> أشخاص (وصلت للحد الأقصى لهذا الجهاز)
                </span>
              ) : (
                <span>
                  👥 يمكنك تسجيل حتى <strong>{REGULAR_MAX_REGISTRATIONS} أشخاص</strong> من هذا الجهاز — تم تسجيل{" "}
                  <strong>{myRegCount}</strong> (متبقي <strong>{remainingRegularSlots}</strong>)
                </span>
              )}
            </div>

            {/* Confirmed Tickets Registered From This Device */}
            {myRegistrations.length > 0 && (
              <div className="sdn-ticket sdn-my-tickets-wrap">
                <div className="sdn-ticket-top">
                  <div className="sdn-ticket-badge">
                    ✅ تسجيلاتك المؤكدة من هذا الجهاز ({myRegistrations.length}
                    {!isAdmin ? ` / ${REGULAR_MAX_REGISTRATIONS}` : ""}) {justConfirmed ? "🎉" : ""}
                  </div>
                </div>

                <div className="sdn-ticket-body sdn-my-tickets-list">
                  {myRegistrations.map((reg) => {
                    const famTotal = (Number(reg.adults) || 0) + (Number(reg.children) || 0);
                    return (
                      <div key={reg.id} className="sdn-mini-ticket-row">
                        <div className="sdn-mini-ticket-num">#{reg.number}</div>
                        <div className="sdn-mini-ticket-info">
                          <strong>{reg.name}</strong>
                          <span>
                            بالغين: {reg.adults} • أطفال: {reg.children} • الإجمالي: {famTotal}
                          </span>
                          {reg.hasComment && (
                            <span className="sdn-mini-ticket-note">
                              🔒 تم إرسال ملاحظتك مشفّرة للأدمن
                            </span>
                          )}
                        </div>
                        <a
                          href={buildDirectWhatsAppUrl(buildModifyWhatsAppMsg(reg))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sdn-wa-icon-btn sdn-wa-icon-btn-sm"
                          title={`طلب تعديل تسجيل #${reg.number} عبر واتساب`}
                          aria-label={`طلب تعديل تسجيل #${reg.number} عبر واتساب`}
                        >
                          <WhatsAppIcon size={18} />
                        </a>
                      </div>
                    );
                  })}
                </div>

                {reachedRegularLimit && (
                  <div className="sdn-lock-warning">
                    <div className="sdn-lock-warning-row">
                      <span className="sdn-lock-warning-text">
                        🔒 <strong>اكتمل الحد الأقصى ({REGULAR_MAX_REGISTRATIONS} أشخاص):</strong> لتسجيل المزيد أو طلب تعديل،
                        تواصل مباشرة عبر أيقونة واتساب:
                      </span>
                      <a
                        href={buildDirectWhatsAppUrl(myModifyWhatsAppMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sdn-wa-icon-btn sdn-wa-icon-btn-lg"
                        title="تواصل عبر واتساب"
                        aria-label="تواصل عبر واتساب"
                      >
                        <WhatsAppIcon size={24} />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* REGISTRATION FORM (Open up to 5 people for regular users; ALWAYS open & unlimited for Admin) */}
            {!reachedRegularLimit && (
              <form onSubmit={handleConfirmRegistration} className="sdn-form">
                <div className="sdn-field">
                  <label htmlFor="sdn-name">
                    {myRegCount > 0 ? "الاسم الكامل للشخص التالي *" : "الاسم الكامل *"}
                  </label>
                  <input
                    id="sdn-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="اكتب الاسم الثلاثي الكامل هنا..."
                    required
                    maxLength={80}
                    autoComplete="name"
                    className="sdn-input"
                  />
                </div>

                <div className="sdn-counters-row">
                  <NumberStepper
                    id="sdn-adults-input"
                    label="عدد البالغين (أفراد الأسرة الكبار)"
                    value={adultsInput}
                    onChange={setAdultsInput}
                    min={1}
                    max={isAdmin ? null : REGULAR_MAX_ADULTS}
                    limitBadge={isAdmin ? "🔓 مفتوح" : ""}
                    incAriaLabel="زيادة عدد البالغين"
                    decAriaLabel="تقليل عدد البالغين"
                  />

                  <NumberStepper
                    id="sdn-children-input"
                    label="عدد الأطفال"
                    value={childrenInput}
                    onChange={setChildrenInput}
                    min={0}
                    max={isAdmin ? null : REGULAR_MAX_CHILDREN}
                    limitBadge={isAdmin ? "🔓 مفتوح" : ""}
                    incAriaLabel="زيادة عدد الأطفال"
                    decAriaLabel="تقليل عدد الأطفال"
                  />
                </div>

                <div className="sdn-family-preview">
                  <span>
                    سيتم حجز الرقم التلقائي <strong>#{nextNumber}</strong>
                  </span>
                  <span>
                    إجمالي أفراد الأسرة:{" "}
                    <strong>{(Number(adultsInput) || 0) + (Number(childrenInput) || 0)}</strong>{" "}
                    {(Number(adultsInput) || 0) + (Number(childrenInput) || 0) === 1 ? "شخص" : "أفراد"}
                  </span>
                </div>

                <div className="sdn-field">
                  <label htmlFor="sdn-comment" className="sdn-label-flex">
                    <span>تعليق أو ملاحظة (اختياري)</span>
                    <span className="sdn-private-chip">🔒 مشفّر — يراه الأدمن فقط</span>
                  </label>
                  <textarea
                    id="sdn-comment"
                    rows={2}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="اكتب أي ملاحظة أو استفسار خاص للإدارة (لن يظهر لأي شخص آخر)..."
                    maxLength={140}
                    className="sdn-input sdn-textarea"
                  />
                </div>

                {formError && <div className="sdn-form-error">⚠️ {formError}</div>}

                {/* Confirm Button + Pure WhatsApp Icon Button Right Beside It */}
                <div className="sdn-submit-row-compact">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sdn-btn sdn-btn-confirm sdn-submit-main"
                  >
                    <span>
                      {isSubmitting
                        ? "⏳ جاري التأكيد والمزامنة..."
                        : `✅ تأكيد الحضور الآن (رقم #${nextNumber})`}
                    </span>
                  </button>

                  <a
                    href={buildDirectWhatsAppUrl(generalWhatsAppMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sdn-wa-icon-btn sdn-wa-icon-btn-form"
                    title="طلب تعديل أو تأكيد عبر واتساب"
                    aria-label="طلب تعديل عبر واتساب"
                  >
                    <WhatsAppIcon size={25} />
                  </a>
                </div>

                <p className="sdn-lock-hint">
                  {isAdmin
                    ? "🔓 بصفتك الأدمن يمكنك تسجيل أي عدد من الأشخاص والتعديل والحذف بحرية تامة."
                    : `ℹ️ يمكنك تسجيل حتى ${REGULAR_MAX_REGISTRATIONS} أشخاص من هذا الجهاز، وبعد تثبيت أي تسجيل يتم تعديله عبر أيقونة واتساب.`}
                </p>
              </form>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* ATTENDEES LIST + TELEGRAM PHOTO-SPOILER + ADMIN CHECK-IN         */}
        {/* ================================================================ */}
        <section className="sdn-section" aria-label="كشف المسجلين والحضور">
          <div className="sdn-card">
            <div className="sdn-list-header">
              <div>
                <h2 className="sdn-list-title">
                  قائمة المؤكدين وحصر الحضور{" "}
                  <span className="sdn-count-badge">{registrations.length}</span>
                </h2>
                <p className="sdn-list-desc">
                  {isAdmin
                    ? allNamesRevealed
                      ? "وضع الأدمن مفتوح: جميع الأسماء ظاهرة حالياً — يمكنك إخفاء الكل أو إخفاء أي اسم بمفرده."
                      : "وضع الأدمن مفتوح: الأسماء مخفية افتراضياً — اضغط على أي اسم لفتحه بمفرده دون فتح الكل، أو اضغط «فتح جميع الأسماء»."
                    : "الأسماء مخفية بتأثير إخفاء تلغرام — يمكن للأدمن فتح أي اسم بمفرده بالكود دون فتح الكل (يظهر لك اسمك ورقمك فقط)، ويمكن للعامة الضغط على كوش (تأكيد الحضور ✓)."}
                </p>
              </div>

              <div className="sdn-list-header-actions">
                {!isAdmin ? (
                  <button
                    type="button"
                    onClick={() => openAdminPassModal(null)}
                    className="sdn-btn sdn-btn-reveal"
                  >
                    🔐 دخول الأدمن (لفتح الأسماء)
                  </button>
                ) : (
                  <>
                    {allNamesRevealed ? (
                      <button
                        type="button"
                        onClick={handleHideAllNames}
                        className="sdn-btn sdn-btn-sm sdn-btn-hide-all"
                      >
                        🙈 إخفاء جميع الأسماء
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRevealAllNames}
                        className="sdn-btn sdn-btn-sm sdn-btn-reveal"
                      >
                        👁️ فتح جميع الأسماء
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setManualError("");
                        setShowAddModal(true);
                      }}
                      className="sdn-btn sdn-btn-sm sdn-btn-green"
                    >
                      ➕ إضافة حضور
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyReport}
                      className="sdn-btn sdn-btn-sm sdn-btn-dark"
                    >
                      📋 نسخ تقرير
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="sdn-btn sdn-btn-sm sdn-btn-light"
                      title="طباعة كشف الحضور مرتب حسب رقم التسجيل مع كوشين (حضر / لا)"
                    >
                      🖨️ طباعة
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBackupModal(true)}
                      className="sdn-btn sdn-btn-sm sdn-btn-light"
                    >
                      ☁️ تحديث/نسخ
                    </button>
                    <button
                      type="button"
                      onClick={handleAdminLock}
                      className="sdn-btn sdn-btn-sm sdn-btn-red"
                    >
                      🔒 إخفاء وقفل
                    </button>
                  </>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="sdn-admin-bar">
                <div className="sdn-admin-reveal-strip">
                  <span className="sdn-admin-reveal-status">
                    {allNamesRevealed
                      ? `👁️ جميع الأسماء مفتوحة حالياً (${registrations.length})`
                      : adminRevealedCount > 0
                      ? `🔓 مفتوح حالياً: ${adminRevealedCount} من ${registrations.length} اسم فقط (اضغط على أي اسم آخر لفتحه منفرداً)`
                      : "🔒 جميع الأسماء مخفية — اضغط على أي اسم لفتحه بمفرده دون فتح الكل"}
                  </span>
                  <div className="sdn-admin-reveal-btns">
                    {!allNamesRevealed && (
                      <button
                        type="button"
                        onClick={handleRevealAllNames}
                        className="sdn-mini-action-btn sdn-mini-action-reveal"
                      >
                        👁️ فتح جميع الأسماء
                      </button>
                    )}
                    {adminRevealedCount > 0 && (
                      <button
                        type="button"
                        onClick={handleHideAllNames}
                        className="sdn-mini-action-btn sdn-mini-action-hide"
                      >
                        🙈 {allNamesRevealed ? "إخفاء الكل" : "إخفاء المفتوحة"}
                      </button>
                    )}
                  </div>
                </div>
                <div className="sdn-admin-controls">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="🔍 ابحث بالاسم أو الرقم أو التعليق..."
                    className="sdn-input sdn-search-input"
                  />
                  <div className="sdn-filter-pills">
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "all" ? "active" : ""}`}
                      onClick={() => setFilterMode("all")}
                    >
                      الكل ({stats.totalGroups})
                    </button>
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "present" ? "active" : ""}`}
                      onClick={() => setFilterMode("present")}
                    >
                      🔵 تأكيد الحضور ({stats.presentGroups})
                    </button>
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "event_present" ? "active" : ""}`}
                      onClick={() => setFilterMode("event_present")}
                    >
                      🟢 حضر الفعالية ({stats.eventPresentGroups})
                    </button>
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "event_absent" ? "active" : ""}`}
                      onClick={() => setFilterMode("event_absent")}
                    >
                      ⏳ غياب الفعالية ({stats.eventAbsentGroups})
                    </button>
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "commented" ? "active" : ""}`}
                      onClick={() => setFilterMode("commented")}
                    >
                      💬 تعليقات ({stats.withComments})
                    </button>
                  </div>
                </div>

                <div className="sdn-dual-progress">
                  <div className="sdn-progress-wrap">
                    <div className="sdn-progress-labels">
                      <span>
                        🔵 كوش تأكيد الحضور:{" "}
                        <strong>
                          {stats.presentPeople} من {stats.totalPeople} فرد
                        </strong>
                      </span>
                      <strong>{stats.presentPercent}%</strong>
                    </div>
                    <div className="sdn-progress-track">
                      <div
                        className="sdn-progress-fill sdn-progress-blue"
                        style={{ width: `${stats.presentPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="sdn-progress-wrap">
                    <div className="sdn-progress-labels">
                      <span>
                        🟢 كوش حضور يوم الفعالية (09/01/2027):{" "}
                        <strong>
                          {stats.eventPresentPeople} من {stats.totalPeople} فرد
                        </strong>
                      </span>
                      <strong>{stats.eventPresentPercent}%</strong>
                    </div>
                    <div className="sdn-progress-track">
                      <div
                        className="sdn-progress-fill"
                        style={{ width: `${stats.eventPresentPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {displayedRegistrations.length === 0 ? (
              <div className="sdn-empty-state">
                <div className="sdn-empty-icon">🇸🇩</div>
                <p>
                  {registrations.length === 0
                    ? "كن أول من يؤكد حضوره في اليوم السوداني المفتوح!"
                    : "لا توجد نتائج مطابقة لخيار البحث الحالي."}
                </p>
              </div>
            ) : (
              <div className="sdn-attendees-list">
                {displayedRegistrations.map((reg) => {
                  const isMine = myLocalRegMap.has(reg.id);
                  const revealedByAdmin = isRegRevealedByAdmin(reg.id);
                  const canSeeName = isMine || revealedByAdmin;
                  const dec = getDecrypted(reg);
                  const familyTotal =
                    (Number(reg.adults) || 0) + (Number(reg.children) || 0);

                  return (
                    <div
                      key={reg.id}
                      className={`sdn-row ${isMine ? "sdn-row-mine" : ""} ${
                        isAdmin && reg.eventPresent ? "sdn-row-present" : ""
                      }`}
                    >
                      {/* Band 1: Number + Full-Width Name + Aligned Edit/Delete Icons */}
                      <div className="sdn-row-top">
                        <div className="sdn-row-identity">
                          <div className="sdn-row-num">#{reg.number}</div>
                          <div className="sdn-row-name-wrap">
                            {canSeeName ? (
                              <span className="sdn-row-name">
                                {dec.name || "جاري فك التشفير..."}
                              </span>
                            ) : (
                              <TelegramPhotoSpoiler
                                seed={reg.number}
                                regNumber={reg.number}
                                isAdmin={isAdmin}
                                onClick={() => handleToggleRevealSingle(reg)}
                              />
                            )}
                            {(isMine ||
                              reg.present ||
                              (isAdmin && reg.eventPresent) ||
                              (isAdmin && !isMine)) && (
                              <div className="sdn-row-badges">
                                {isMine && (
                                  <span className="sdn-mine-badge">تسجيلك</span>
                                )}
                                {reg.present && (
                                  <span className="sdn-confirmed-chip">مؤكد ✓</span>
                                )}
                                {isAdmin && reg.eventPresent && (
                                  <span className="sdn-present-chip">حضر الفعالية ✓</span>
                                )}
                                {isAdmin && !isMine && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleRevealSingle(reg)}
                                    className={
                                      revealedByAdmin
                                        ? "sdn-hide-one-chip"
                                        : "sdn-reveal-one-chip"
                                    }
                                    title={
                                      revealedByAdmin
                                        ? `إخفاء اسم المسجل #${reg.number}`
                                        : `فتح اسم المسجل #${reg.number} فقط`
                                    }
                                  >
                                    {revealedByAdmin ? "🙈 إخفاء الاسم" : "👁️ فتح الاسم"}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="sdn-row-actions">
                            <button
                              type="button"
                              onClick={() => openEditModal(reg)}
                              className="sdn-icon-btn sdn-icon-edit"
                              title="تعديل"
                              aria-label="تعديل"
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReg(reg)}
                              className="sdn-icon-btn sdn-icon-del"
                              title="حذف"
                              aria-label="حذف"
                            >
                              🗑️
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Band 2: Clean Meta Counters + Admin Private Comment */}
                      <div className="sdn-row-meta">
                        <span className="sdn-meta-chip">👤 بالغين: {reg.adults}</span>
                        <span className="sdn-meta-chip">🧒 أطفال: {reg.children}</span>
                        <span className="sdn-meta-chip sdn-meta-total">
                          المجموع: {familyTotal}
                        </span>
                        {isAdmin && !revealedByAdmin && reg.hasComment && (
                          <span className="sdn-meta-chip sdn-meta-note-hidden">
                            💬 ملاحظة (افتح الاسم لعرضها)
                          </span>
                        )}
                        {isAdmin && reg.eventCheckedInAt && (
                          <span className="sdn-checkin-time">
                            ⏱️ {formatArabicTime(reg.eventCheckedInAt)}
                          </span>
                        )}
                      </div>

                      {revealedByAdmin && dec.comment && dec.comment.trim() && (
                        <div className="sdn-admin-comment">
                          <span>💬 تعليق خاص للأدمن:</span> {dec.comment}
                        </div>
                      )}

                      {/* Band 3: Check-in Bar (تأكيد الحضور للعامة | حضور الفعالية لمن لديه الكود فقط) */}
                      <div
                        className={`sdn-dual-coche ${
                          isAdmin ? "" : "sdn-dual-coche-single"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleTogglePresent(reg)}
                          className={`sdn-coche-pill sdn-coche-confirm ${
                            reg.present ? "checked" : ""
                          }`}
                          title="كوش تأكيد الحضور"
                          aria-label={`كوش تأكيد الحضور رقم ${reg.number}`}
                        >
                          <span className="sdn-coche-box">{reg.present ? "✓" : ""}</span>
                          <span>تأكيد الحضور</span>
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleToggleEventPresent(reg)}
                            className={`sdn-coche-pill sdn-coche-event ${
                              reg.eventPresent ? "checked" : ""
                            }`}
                            title="كوش الحضور الفعلي يوم الفعالية (09/01/2027)"
                            aria-label={`كوش حضور الفعالية رقم ${reg.number}`}
                          >
                            <span className="sdn-coche-box">
                              {reg.eventPresent ? "✓" : ""}
                            </span>
                            <span>حضور الفعالية</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* COMPACT LIVE BOTTOM TOTALS SUMMARY (تأكيد الحضور للعامة + يوم الفعالية للأدمن فقط) */}
        {/* ================================================================ */}
        <section className="sdn-section sdn-section-tight" aria-label="الإجمالي المباشر للحضور">
          <div className="sdn-summary-panel sdn-summary-compact">
            <div className="sdn-summary-head">
              <div className="sdn-summary-title-group">
                <span
                  className={`sdn-live-dot ${liveConnected ? "" : "sdn-live-dot-warn"}`}
                  aria-hidden="true"
                />
                <h2>الإجمالي المباشر للمؤكدين والحضور</h2>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await syncFromCloud(true);
                  showToast("تمت المزامنة اللحظية بنجاح ⚡");
                }}
                disabled={isSyncingNow}
                className={`sdn-sync-badge sdn-sync-btn ${
                  liveConnected ? "" : "sdn-sync-badge-warn"
                }`}
                title="اضغط للتحديث والمزامنة الفورية"
              >
                <span>{isSyncingNow ? "⏳ جاري المزامنة..." : syncState}</span>
                {lastSyncTime && !isSyncingNow && (
                  <span className="sdn-sync-time"> • {lastSyncTime}</span>
                )}
              </button>
            </div>

            {/* Compact 4-stat bar for total registrations */}
            <div className="sdn-summary-grid sdn-summary-grid-compact">
              <div className="sdn-stat-card sdn-stat-red">
                <span className="sdn-stat-label">المؤكدين</span>
                <strong className="sdn-stat-val">{stats.totalGroups}</strong>
              </div>

              <div className="sdn-stat-card sdn-stat-dark">
                <span className="sdn-stat-label">البالغين</span>
                <strong className="sdn-stat-val">{stats.totalAdults}</strong>
              </div>

              <div className="sdn-stat-card sdn-stat-gold">
                <span className="sdn-stat-label">الأطفال</span>
                <strong className="sdn-stat-val">{stats.totalChildren}</strong>
              </div>

              <div className="sdn-stat-card sdn-stat-green">
                <span className="sdn-stat-label">الإجمالي الكلي</span>
                <strong className="sdn-stat-val">{stats.totalPeople}</strong>
              </div>
            </div>

            {/* Separated Tallies: 1) Attendance Confirmation (Public)  2) Event Day Attendance (Code/Admin Only) */}
            <div
              className={`sdn-split-tallies ${
                isAdmin ? "" : "sdn-split-tallies-single"
              }`}
            >
              <div className="sdn-tally-group sdn-tally-group-confirm">
                <div className="sdn-tally-group-title">🔵 تأكيد الحضور (كوش تأكيد الحضور)</div>
                <div className="sdn-tally-pair">
                  <span>تم التأكيد: <strong>{stats.presentGroups} ({stats.presentPeople} فرد)</strong></span>
                  <span>متبقي: <strong>{stats.absentGroups} ({stats.absentPeople} فرد)</strong></span>
                </div>
              </div>

              {isAdmin && (
                <div className="sdn-tally-group sdn-tally-group-event">
                  <div className="sdn-tally-group-title">🟢 حضور يوم الفعالية 09/01/2027 (كوش الفعالية)</div>
                  <div className="sdn-tally-pair">
                    <span>حضر فعلياً: <strong>{stats.eventPresentGroups} ({stats.eventPresentPeople} فرد)</strong></span>
                    <span>غياب: <strong>{stats.eventAbsentGroups} ({stats.eventAbsentPeople} فرد)</strong></span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* COMPACT MINI EXECUTIVE OFFICE BAR (خط صغير خالص في الأسفل)       */}
        {/* ================================================================ */}
        <section className="sdn-section sdn-section-tight" aria-label="المكتب التنفيذي وأمانات الجمعية">
          <div className="sdn-exec-mini-box">
            <div className="sdn-exec-mini-head">
              <SudanFlag width={18} height={12} />
              <span>المكتب التنفيذي — الجمعية السودانية بمدينة بيزنسون</span>
            </div>
            <div className="sdn-exec-mini-list">
              {EXECUTIVE_OFFICES.map((member, idx) => (
                <span key={idx} className="sdn-exec-mini-chip">
                  <em>{member.role}:</em> <strong>{member.name}</strong>
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================ */}
      {/* OFFICIAL CLOSING & ANIMATED R / RAHAMTALLAH + WHATSAPP ICON ONLY */}
      {/* ================================================================ */}
      <footer className="sdn-footer">
        <div className="sdn-container">
          <div className="sdn-closing-box">
            <div className="sdn-closing-flags">
              <SudanFlag width={38} height={25} wave />
              <h3 className="sdn-hababkom">حبابكم عشرة</h3>
              <SudanFlag width={38} height={25} wave />
            </div>
            <p className="sdn-media-office">
              أمانة الإعلام بالجمعية السودانية بمدينة بيزنسون
            </p>
          </div>

          {/* Animated R <-> Rahamtallah + Pure WhatsApp Icon ONLY (no label, no number) */}
          <div className="sdn-designer-bar">
            <AnimatedRahamtallahSignature />
            <a
              href={buildDirectWhatsAppUrl(generalWhatsAppMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="sdn-wa-icon-btn sdn-wa-icon-btn-footer"
              title="تواصل عبر واتساب"
              aria-label="تواصل عبر واتساب"
            >
              <WhatsAppIcon size={24} />
            </a>
          </div>
        </div>
      </footer>

      {/* ================================================================ */}
      {/* MODAL 1: ADMIN PASSWORD PROMPT                                   */}
      {/* ================================================================ */}
      {showPassModal && (
        <div
          className="sdn-modal-backdrop"
          onClick={closeAdminPassModal}
        >
          <div className="sdn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sdn-modal-head">
              <h3>
                {pendingRevealTarget
                  ? `🔐 فتح الاسم #${pendingRevealTarget.number} بالكود (للأدمن فقط)`
                  : "🔐 دخول الأدمن بالكود"}
              </h3>
              <button
                type="button"
                onClick={closeAdminPassModal}
                className="sdn-modal-close"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAdminUnlock} className="sdn-modal-body">
              <p className="sdn-modal-desc">
                {pendingRevealTarget
                  ? `أدخل كود الأدمن لفتح اسم المسجل #${pendingRevealTarget.number} فقط دون فتح بقية الأسماء. يمكنك لاحقاً فتح أي اسم آخر بمفرده أو الضغط على «فتح جميع الأسماء».`
                  : "أدخل كود الأدمن لتفعيل صلاحيات الإدارة. ستبقى جميع الأسماء مخفية افتراضياً، ويمكنك فتح أي اسم بمفرده بالضغط عليه أو الضغط على «فتح جميع الأسماء»."}
              </p>
              <input
                type="password"
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  if (passError) setPassError("");
                }}
                placeholder="أدخل كود الأدمن..."
                autoFocus
                className="sdn-input"
              />
              {passError && <div className="sdn-form-error">⚠️ {passError}</div>}
              <div className="sdn-modal-actions">
                <button
                  type="submit"
                  disabled={unlocking}
                  className="sdn-btn sdn-btn-confirm"
                >
                  {unlocking
                    ? "⏳ جاري الفتح..."
                    : pendingRevealTarget
                    ? `🔓 فتح الاسم #${pendingRevealTarget.number} فقط`
                    : "🔓 دخول الأدمن"}
                </button>
                <button
                  type="button"
                  onClick={closeAdminPassModal}
                  className="sdn-btn sdn-btn-light"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 2: ADMIN EDIT REGISTRATION                                 */}
      {/* ================================================================ */}
      {editingReg && isAdmin && (
        <div
          className="sdn-modal-backdrop"
          onClick={() => setEditingReg(null)}
        >
          <div className="sdn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sdn-modal-head">
              <h3>✏️ تعديل تسجيل رقم #{editingReg.number}</h3>
              <button
                type="button"
                onClick={() => setEditingReg(null)}
                className="sdn-modal-close"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="sdn-modal-body">
              <div className="sdn-field">
                <label>الاسم</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => {
                    setEditName(e.target.value);
                    if (editError) setEditError("");
                  }}
                  required
                  className="sdn-input"
                />
              </div>
              <div className="sdn-counters-row">
                <NumberStepper
                  id="sdn-edit-adults"
                  label="البالغين"
                  value={editAdults}
                  onChange={setEditAdults}
                  min={1}
                  max={null}
                  limitBadge="🔓 مفتوح"
                  incAriaLabel="زيادة عدد البالغين"
                  decAriaLabel="تقليل عدد البالغين"
                />
                <NumberStepper
                  id="sdn-edit-children"
                  label="الأطفال"
                  value={editChildren}
                  onChange={setEditChildren}
                  min={0}
                  max={null}
                  limitBadge="🔓 مفتوح"
                  incAriaLabel="زيادة عدد الأطفال"
                  decAriaLabel="تقليل عدد الأطفال"
                />
              </div>
              <div className="sdn-field">
                <label>التعليق الخاص (للأدمن)</label>
                <textarea
                  rows={2}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  maxLength={140}
                  className="sdn-input sdn-textarea"
                />
              </div>
              {editError && <div className="sdn-form-error">⚠️ {editError}</div>}
              <div className="sdn-modal-actions">
                <button type="submit" className="sdn-btn sdn-btn-confirm">
                  💾 حفظ التعديلات
                </button>
                <button
                  type="button"
                  onClick={() => setEditingReg(null)}
                  className="sdn-btn sdn-btn-light"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 3: ADMIN MANUAL ADD ATTENDEE                               */}
      {/* ================================================================ */}
      {showAddModal && isAdmin && (
        <div
          className="sdn-modal-backdrop"
          onClick={() => setShowAddModal(false)}
        >
          <div className="sdn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sdn-modal-head">
              <h3>➕ إضافة حضور يدوي (رقم #{nextNumber})</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="sdn-modal-close"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleManualAdd} className="sdn-modal-body">
              <div className="sdn-field">
                <label>الاسم الكامل</label>
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => {
                    setManualName(e.target.value);
                    if (manualError) setManualError("");
                  }}
                  placeholder="اكتب الاسم الثلاثي الكامل..."
                  required
                  autoFocus
                  className="sdn-input"
                />
              </div>
              <div className="sdn-counters-row">
                <NumberStepper
                  id="sdn-manual-adults"
                  label="البالغين"
                  value={manualAdults}
                  onChange={setManualAdults}
                  min={1}
                  max={null}
                  limitBadge="🔓 مفتوح"
                  incAriaLabel="زيادة عدد البالغين"
                  decAriaLabel="تقليل عدد البالغين"
                />
                <NumberStepper
                  id="sdn-manual-children"
                  label="الأطفال"
                  value={manualChildren}
                  onChange={setManualChildren}
                  min={0}
                  max={null}
                  limitBadge="🔓 مفتوح"
                  incAriaLabel="زيادة عدد الأطفال"
                  decAriaLabel="تقليل عدد الأطفال"
                />
              </div>
              <div className="sdn-field">
                <label>ملاحظة (اختياري)</label>
                <input
                  type="text"
                  value={manualComment}
                  onChange={(e) => setManualComment(e.target.value)}
                  maxLength={140}
                  className="sdn-input"
                />
              </div>
              <label className="sdn-checkbox-inline">
                <input
                  type="checkbox"
                  checked={manualPresent}
                  onChange={(e) => setManualPresent(e.target.checked)}
                />
                <span>وضع علامة (كوش ✓) تأكيد الحضور وحضور الفعالية فوراً</span>
              </label>
              {manualError && <div className="sdn-form-error">⚠️ {manualError}</div>}
              <div className="sdn-modal-actions">
                <button type="submit" className="sdn-btn sdn-btn-confirm">
                  ✅ إضافة الآن
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="sdn-btn sdn-btn-light"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 4: ADMIN SYNC STATUS & BACKUP                              */}
      {/* ================================================================ */}
      {showBackupModal && isAdmin && (
        <div
          className="sdn-modal-backdrop"
          onClick={() => setShowBackupModal(false)}
        >
          <div className="sdn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sdn-modal-head">
              <h3>☁️ المزامنة السحابية والنسخ الاحتياطي</h3>
              <button
                type="button"
                onClick={() => setShowBackupModal(false)}
                className="sdn-modal-close"
              >
                ✕
              </button>
            </div>
            <div className="sdn-modal-body">
              <p className="sdn-modal-desc">
                جميع التسجيلات والتعديلات متزامنة لحظياً بين جميع الأجهزة ومحفوظة
                تلقائياً حتى عند تحديث الصفحة.
              </p>
              <div className="sdn-backup-row">
                <button
                  type="button"
                  onClick={async () => {
                    await syncFromCloud(true);
                    showToast("تم تحديث البيانات من السحابة ✓");
                  }}
                  className="sdn-btn sdn-btn-confirm"
                >
                  🔄 تحديث الآن
                </button>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="sdn-btn sdn-btn-dark"
                >
                  💾 تنزيل نسخة (JSON)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* DEDICATED COMPACT PRINT SHEET (SORTED NAMES + حضر / لا CHECKBOXES) */}
      {/* ================================================================ */}
      <section className="sdn-print-sheet" aria-label="كشف حضور اليوم السوداني المفتوح للطباعة">
        <div className="sdn-print-accent" aria-hidden="true">
          <span style={{ background: "#D21034" }} />
          <span style={{ background: "#E5E7EB" }} />
          <span style={{ background: "#111315" }} />
          <span style={{ background: "#007229" }} />
        </div>

        <header className="sdn-print-header">
          <div className="sdn-print-title-block">
            <SudanFlag width={24} height={16} />
            <div>
              <h1 className="sdn-print-title">كشف حضور اليوم السوداني المفتوح</h1>
              <div className="sdn-print-subtitle">
                الجمعية السودانية بمدينة بيزنسون — الترتيب: حسب رقم التسجيل
                {filterMode !== "all" ? ` • ${printFilterLabel}` : ""}
              </div>
            </div>
          </div>
          <div className="sdn-print-event-meta">
            <div>السبت 9 يناير 2027 • 12:00 - 22:00</div>
            <div dir="ltr">SALLE BATTANT — 48 rue Battant, Besançon</div>
          </div>
        </header>

        <div className="sdn-print-stats-bar">
          <span>
            المسجلين: <strong>{printTotals.groups}</strong>
          </span>
          <span>
            البالغين: <strong>{printTotals.adults}</strong>
          </span>
          <span>
            الأطفال: <strong>{printTotals.children}</strong>
          </span>
          <span>
            الإجمالي الكلي: <strong>{printTotals.people} فرد</strong>
          </span>
          <span>
            تاريخ الطباعة:{" "}
            <strong dir="ltr">
              {new Date().toLocaleDateString("fr-FR")}
            </strong>
          </span>
        </div>

        <table className="sdn-print-table">
          <thead>
            <tr>
              <th className="col-regno">الرقم</th>
              <th className="col-name">الاسم الكامل</th>
              <th className="col-num">بالغ</th>
              <th className="col-num">طفل</th>
              <th className="col-num col-total">المجموع</th>
              <th className="col-coche col-coche-yes">حضر</th>
              <th className="col-coche col-coche-no">لا</th>
              <th className="col-notes">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {printRegistrations.length === 0 ? (
              <tr>
                <td colSpan={8} className="sdn-print-empty">
                  لا توجد أسماء مسجلة للطباعة حالياً.
                </td>
              </tr>
            ) : (
              <>
                {printRegistrations.map((item) => (
                  <tr key={item.reg.id}>
                    <td className="col-regno">#{item.reg.number}</td>
                    <td className="col-name">
                      {item.displayName || "—"}
                    </td>
                    <td className="col-num">{item.adults}</td>
                    <td className="col-num">{item.children}</td>
                    <td className="col-num col-total">{item.total}</td>
                    <td className="col-coche">
                      <span className="sdn-print-check">
                        <span className="sdn-print-box">
                          {isAdmin && item.reg.eventPresent ? "✓" : ""}
                        </span>
                        <span className="sdn-print-check-lbl">حضر</span>
                      </span>
                    </td>
                    <td className="col-coche">
                      <span className="sdn-print-check">
                        <span className="sdn-print-box" />
                        <span className="sdn-print-check-lbl">لا</span>
                      </span>
                    </td>
                    <td className="col-notes">{item.comment}</td>
                  </tr>
                ))}
                <tr className="sdn-print-total-row">
                  <td colSpan={2} className="col-name">
                    الإجمالي ({printTotals.groups} تسجيل)
                  </td>
                  <td className="col-num">{printTotals.adults}</td>
                  <td className="col-num">{printTotals.children}</td>
                  <td className="col-num col-total">{printTotals.people}</td>
                  <td className="col-coche" />
                  <td className="col-coche" />
                  <td className="col-notes" />
                </tr>
              </>
            )}
          </tbody>
        </table>

        <footer className="sdn-print-footer">
          <div className="sdn-print-sign-row">
            <span>إجمالي الحضور الفعلي: ____________</span>
            <span>إجمالي الغياب: ____________</span>
            <span>مسؤول الاستقبال: ___________________</span>
          </div>
          <div className="sdn-print-foot-note">
            أمانة الإعلام بالجمعية السودانية بمدينة بيزنسون — رقم التسجيل هو الرقم في القائمة
          </div>
        </footer>
      </section>
    </div>
  );
}

// ============================================================================
// Embedded Styles (Self-contained, fast, zero external CSS dependencies)
// ============================================================================
const CSS_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');

.sdn-root {
  --red: #D21034;
  --green: #007229;
  --black: #111315;
  --gold: #D4AF37;
  --cream: #FAF8F4;
  --card: #FFFFFF;
  --text: #18181B;
  --muted: #52525B;
  --border: #E4E4E7;

  font-family: 'Cairo', 'Tajawal', system-ui, -apple-system, 'Segoe UI', sans-serif;
  background: var(--cream);
  color: var(--text);
  min-height: 100vh;
  line-height: 1.65;
  box-sizing: border-box;
  overflow-x: hidden;
}

.sdn-root *, .sdn-root *::before, .sdn-root *::after {
  box-sizing: border-box;
}

.sdn-top-ribbon {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  height: 6px;
  position: sticky;
  top: 0;
  z-index: 60;
}

.sdn-container {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 0 16px;
}

@keyframes sdnWave {
  0%, 100% { transform: rotate(-2deg) scaleY(1); }
  50% { transform: rotate(2.5deg) scaleY(0.97); }
}
.sdn-flag-wave {
  animation: sdnWave 3.2s ease-in-out infinite;
  transform-origin: left center;
}

.sdn-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 120;
  padding: 12px 22px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.95rem;
  color: #fff;
  box-shadow: 0 12px 32px rgba(0,0,0,0.28);
  max-width: calc(100vw - 32px);
  text-align: center;
  animation: sdnToastIn 0.28s ease;
}
.sdn-toast-success { background: linear-gradient(135deg, #007229, #059669); }
.sdn-toast-info { background: linear-gradient(135deg, #1E293B, #334155); }
.sdn-toast-error { background: linear-gradient(135deg, #B91C1C, #D21034); }

@keyframes sdnToastIn {
  from { opacity: 0; transform: translate(-50%, 16px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

.sdn-hero {
  position: relative;
  background:
    radial-gradient(circle at 12% 18%, rgba(210, 16, 52, 0.32), transparent 44%),
    radial-gradient(circle at 88% 22%, rgba(0, 114, 41, 0.34), transparent 46%),
    linear-gradient(155deg, #0B0F14 0%, #161C24 52%, #0E1F16 100%);
  color: #FFFFFF;
  padding: 20px 0 42px;
  border-bottom: 4px solid var(--gold);
  overflow: hidden;
}

.sdn-hero-pattern {
  position: absolute;
  inset: 0;
  opacity: 0.08;
  background-image: radial-gradient(#D4AF37 1.2px, transparent 1.2px);
  background-size: 22px 22px;
  pointer-events: none;
}

.sdn-hero-inner {
  position: relative;
  z-index: 2;
  text-align: center;
}

.sdn-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.sdn-assoc-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 700;
  backdrop-filter: blur(8px);
}

.sdn-admin-pill {
  border: 1px solid rgba(212, 175, 55, 0.55);
  background: rgba(212, 175, 55, 0.14);
  color: #FDE68A;
  padding: 7px 14px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}
.sdn-admin-pill:hover {
  background: rgba(212, 175, 55, 0.25);
  transform: translateY(-1px);
}
.sdn-admin-pill-active {
  background: rgba(0, 114, 41, 0.9);
  border-color: #4ADE80;
  color: #FFFFFF;
}

.sdn-flags-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 14px;
}

.sdn-open-invite-badge {
  background: linear-gradient(135deg, #D4AF37, #F5E08A, #C9981A);
  color: #111315;
  font-weight: 900;
  font-size: 0.95rem;
  padding: 5px 18px;
  border-radius: 999px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.35);
}

.sdn-main-title {
  margin: 6px 0 8px;
  font-size: clamp(2rem, 6vw, 3.25rem);
  font-weight: 900;
  background: linear-gradient(90deg, #FFFFFF 0%, #FDE68A 48%, #FFFFFF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1.25;
}

.sdn-tagline {
  margin: 0 0 22px;
  font-size: clamp(1.08rem, 3vw, 1.35rem);
  color: #86EFAC;
  font-weight: 700;
}

.sdn-countdown {
  display: inline-grid;
  grid-template-columns: repeat(4, minmax(64px, 84px));
  gap: 10px;
  margin-bottom: 24px;
}

.sdn-cd-box {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 14px;
  padding: 10px 6px;
  backdrop-filter: blur(6px);
}

.sdn-cd-box strong {
  display: block;
  font-size: 1.45rem;
  font-weight: 900;
  color: #FDE68A;
  line-height: 1.1;
}

.sdn-cd-box span {
  font-size: 0.78rem;
  color: #CBD5E1;
}

.sdn-live-now-badge {
  display: inline-block;
  background: var(--green);
  padding: 8px 20px;
  border-radius: 999px;
  font-weight: 800;
  margin-bottom: 22px;
}

.sdn-hero-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

/* Pure WhatsApp Icon-Only Circular/Rounded Button */
.sdn-wa-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #25D366, #128C7E);
  color: #FFFFFF;
  text-decoration: none;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(37, 211, 102, 0.35);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
  flex-shrink: 0;
}
.sdn-wa-icon-btn:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 10px 24px rgba(37, 211, 102, 0.48);
}
.sdn-wa-icon-btn-form {
  width: 54px;
  height: 50px;
}
.sdn-wa-icon-btn-lg {
  width: 50px;
  height: 50px;
  border-radius: 50%;
}
.sdn-wa-icon-btn-footer {
  width: 48px;
  height: 48px;
  border-radius: 50%;
}

.sdn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  font-family: inherit;
  font-size: 0.96rem;
  font-weight: 800;
  cursor: pointer;
  text-decoration: none;
  transition: transform 0.14s ease, box-shadow 0.14s ease, filter 0.14s ease;
}
.sdn-btn:disabled { opacity: 0.7; cursor: wait; }
.sdn-btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.04); }
.sdn-btn:active:not(:disabled) { transform: translateY(0); }

.sdn-btn-primary {
  background: linear-gradient(135deg, #D21034, #A60B28);
  color: #FFFFFF;
  box-shadow: 0 8px 20px rgba(210, 16, 52, 0.35);
}

.sdn-btn-confirm {
  background: linear-gradient(135deg, #007229, #059669);
  color: #FFFFFF;
  box-shadow: 0 8px 20px rgba(0, 114, 41, 0.3);
}

.sdn-btn-whatsapp-outline {
  background: rgba(37, 211, 102, 0.14);
  border: 1.5px solid #4ADE80;
  color: #DCFCE7;
}

.sdn-btn-reveal {
  background: linear-gradient(135deg, #111315, #27272A);
  color: #FDE68A;
  border: 1px solid rgba(212, 175, 55, 0.5);
}

.sdn-btn-dark { background: #18181B; color: #FFFFFF; }
.sdn-btn-green { background: #007229; color: #FFFFFF; }
.sdn-btn-red { background: #D21034; color: #FFFFFF; }
.sdn-btn-light { background: #F4F4F5; color: #18181B; border: 1px solid #D4D4D8; }
.sdn-btn-sm { padding: 8px 13px; font-size: 0.85rem; border-radius: 10px; }

.sdn-main { padding-top: 26px; padding-bottom: 32px; }
.sdn-section { margin-bottom: 26px; }

.sdn-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sdn-section-title-wrap { display: flex; align-items: center; gap: 10px; }
.sdn-section-title-wrap h2 { margin: 0; font-size: 1.32rem; font-weight: 900; }
.sdn-section-sub { font-size: 0.88rem; color: var(--muted); font-weight: 700; }

.sdn-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.sdn-info-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 4px 16px rgba(17, 19, 21, 0.04);
}
.sdn-info-card-wide { grid-column: 1 / -1; }

.sdn-info-icon {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.45rem;
  flex-shrink: 0;
}

.sdn-info-label { font-size: 0.82rem; color: var(--muted); font-weight: 700; }
.sdn-info-value { font-size: 1.08rem; font-weight: 900; color: var(--text); }
.sdn-info-sub { font-size: 0.86rem; color: var(--muted); font-weight: 700; text-align: right; }

.sdn-map-link {
  display: inline-block;
  margin-top: 6px;
  color: var(--green);
  font-weight: 800;
  font-size: 0.88rem;
  text-decoration: none;
}
.sdn-map-link:hover { text-decoration: underline; }

.sdn-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 22px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(17, 19, 21, 0.06);
}

.sdn-register-card { border-top: 5px solid var(--green); }

.sdn-register-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.sdn-register-title { margin: 0 0 4px; font-size: 1.4rem; font-weight: 900; }
.sdn-register-subtitle { margin: 0; color: var(--muted); font-size: 0.92rem; }

.sdn-next-num-box {
  background: linear-gradient(135deg, #111315, #1F2937);
  color: #FFFFFF;
  border: 2px solid var(--gold);
  border-radius: 16px;
  padding: 10px 18px;
  text-align: center;
  min-width: 145px;
  box-shadow: 0 6px 18px rgba(17, 19, 21, 0.18);
}

.sdn-next-num-label { display: block; font-size: 0.76rem; color: #FDE68A; font-weight: 700; }
.sdn-next-num-val { display: block; font-size: 1.75rem; font-weight: 900; line-height: 1.15; color: #FFFFFF; }

.sdn-form { display: flex; flex-direction: column; gap: 16px; }
.sdn-field { display: flex; flex-direction: column; gap: 6px; }
.sdn-field label { font-weight: 800; font-size: 0.92rem; color: var(--text); }

.sdn-label-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.sdn-private-chip {
  font-size: 0.78rem;
  font-weight: 800;
  background: #FEF3C7;
  color: #92400E;
  padding: 2px 10px;
  border-radius: 999px;
}

.sdn-input {
  width: 100%;
  border: 1.5px solid #D4D4D8;
  border-radius: 12px;
  padding: 12px 14px;
  font-family: inherit;
  font-size: 1rem;
  color: var(--text);
  background: #FAFAFA;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.sdn-input:focus {
  outline: none;
  border-color: var(--green);
  background: #FFFFFF;
  box-shadow: 0 0 0 4px rgba(0, 114, 41, 0.12);
}

.sdn-textarea { resize: vertical; min-height: 68px; }

.sdn-counters-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.sdn-counter-box {
  background: #F8FAFC;
  border: 1.5px solid #E2E8F0;
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.sdn-counter-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
}

.sdn-counter-box label { font-size: 0.88rem; font-weight: 800; color: #334155; text-align: center; }

.sdn-limit-chip {
  font-size: 0.7rem;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 999px;
}
.sdn-limit-cap {
  background: #FEF3C7;
  color: #92400E;
  border: 1px solid #FDE68A;
}
.sdn-limit-open {
  background: #DCFCE7;
  color: #166534;
  border: 1px solid #86EFAC;
}

.sdn-stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
}

.sdn-step-btn {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  border: none;
  color: #FFFFFF;
  font-size: 1.5rem;
  line-height: 1;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.1s ease, filter 0.12s ease, opacity 0.12s ease;
}
.sdn-step-inc {
  background: linear-gradient(135deg, #007229, #059669);
  box-shadow: 0 4px 10px rgba(0, 114, 41, 0.28);
}
.sdn-step-dec {
  background: #18181B;
  box-shadow: 0 4px 10px rgba(24, 24, 27, 0.2);
}
.sdn-step-btn:hover:not(:disabled) { filter: brightness(1.08); }
.sdn-step-btn:active:not(:disabled) { transform: scale(0.93); }
.sdn-step-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  box-shadow: none;
}

.sdn-step-input {
  width: 68px;
  height: 46px;
  border: 1.5px solid #CBD5E1;
  border-radius: 12px;
  background: #FFFFFF;
  text-align: center;
  font-family: inherit;
  font-size: 1.35rem;
  font-weight: 900;
  color: var(--text);
  padding: 0 6px;
}
.sdn-step-input:focus {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgba(0, 114, 41, 0.15);
}

.sdn-counter-max-note {
  font-size: 0.74rem;
  font-weight: 700;
  color: #B45309;
  text-align: center;
}

.sdn-admin-ticket-add {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #86EFAC;
  display: flex;
  justify-content: center;
}

.sdn-quota-bar {
  margin-bottom: 14px;
  padding: 9px 14px;
  border-radius: 12px;
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
  color: #166534;
  font-size: 0.86rem;
  font-weight: 700;
  text-align: center;
}
.sdn-quota-admin {
  background: #EFF6FF;
  border-color: #93C5FD;
  color: #1E40AF;
}
.sdn-quota-full {
  background: #FEF3C7;
  border-color: #FDE68A;
  color: #92400E;
}

.sdn-my-tickets-wrap {
  margin-bottom: 18px;
}
.sdn-my-tickets-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
}
.sdn-mini-ticket-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 12px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
}
.sdn-mini-ticket-num {
  min-width: 42px;
  height: 34px;
  border-radius: 9px;
  background: #111315;
  color: #FDE68A;
  font-weight: 900;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sdn-mini-ticket-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sdn-mini-ticket-info strong {
  font-size: 0.96rem;
  color: var(--text);
}
.sdn-mini-ticket-info span {
  font-size: 0.78rem;
  color: var(--muted);
  font-weight: 700;
}
.sdn-mini-ticket-note {
  color: #854D0E !important;
}
.sdn-wa-icon-btn-sm {
  width: 38px;
  height: 38px;
  border-radius: 50%;
}

.sdn-family-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  background: #ECFDF5;
  border: 1px dashed #34D399;
  color: #065F46;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 0.92rem;
}

.sdn-submit-row-compact {
  display: flex;
  align-items: stretch;
  gap: 10px;
}
.sdn-submit-main { flex: 1; }

.sdn-lock-hint { margin: 0; font-size: 0.84rem; color: var(--muted); text-align: center; }

.sdn-form-error {
  background: #FEF2F2;
  border: 1px solid #FECACA;
  color: #B91C1C;
  padding: 10px 14px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
}

.sdn-ticket {
  border: 2px solid var(--green);
  border-radius: 18px;
  overflow: hidden;
  background: #F0FDF4;
}

.sdn-ticket-top {
  background: linear-gradient(135deg, #007229, #065F46);
  color: #FFFFFF;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sdn-ticket-badge { font-weight: 900; font-size: 1.02rem; }

.sdn-ticket-num {
  background: #111315;
  color: #FDE68A;
  border: 1.5px solid var(--gold);
  padding: 4px 14px;
  border-radius: 999px;
  font-size: 1.25rem;
  font-weight: 900;
}

.sdn-ticket-body { padding: 18px; background: #FFFFFF; }

.sdn-ticket-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px dashed #D4D4D8;
  font-size: 1.02rem;
}

.sdn-ticket-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.sdn-ticket-stat {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 10px;
  text-align: center;
}
.sdn-ticket-stat span { display: block; font-size: 0.8rem; color: var(--muted); font-weight: 700; }
.sdn-ticket-stat strong { font-size: 1.35rem; font-weight: 900; }
.sdn-ticket-stat-total { background: #ECFDF5; border-color: #86EFAC; color: #065F46; }

.sdn-ticket-note-sent {
  margin-top: 12px;
  background: #FEFCE8;
  border: 1px solid #FDE047;
  color: #854D0E;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 0.86rem;
  font-weight: 700;
}

.sdn-lock-warning {
  padding: 14px 18px;
  background: #F0FDF4;
  border-top: 1px solid #BBF7D0;
}

.sdn-lock-warning-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.sdn-lock-warning-text { font-size: 0.9rem; color: #14532D; }

/* Attendees List */
.sdn-list-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sdn-list-title {
  margin: 0 0 4px;
  font-size: 1.32rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sdn-count-badge {
  background: var(--red);
  color: #FFFFFF;
  font-size: 0.88rem;
  padding: 2px 10px;
  border-radius: 999px;
}

.sdn-list-desc { margin: 0; font-size: 0.88rem; color: var(--muted); max-width: 580px; }
.sdn-list-header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.sdn-admin-bar {
  background: #F8FAFC;
  border: 1.5px solid #CBD5E1;
  border-radius: 16px;
  padding: 14px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sdn-admin-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.sdn-search-input { max-width: 300px; padding: 9px 12px; font-size: 0.92rem; }
.sdn-filter-pills { display: flex; gap: 6px; flex-wrap: wrap; }

.sdn-pill {
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  color: #334155;
  padding: 6px 12px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
}
.sdn-pill.active { background: #111315; color: #FDE68A; border-color: #111315; }

.sdn-dual-progress {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.sdn-progress-wrap { display: flex; flex-direction: column; gap: 5px; }
.sdn-progress-labels { display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; color: #334155; }
.sdn-progress-track { height: 8px; background: #E2E8F0; border-radius: 999px; overflow: hidden; }
.sdn-progress-fill { height: 100%; background: linear-gradient(90deg, #007229, #22C55E); border-radius: 999px; transition: width 0.35s ease; }
.sdn-progress-blue { background: linear-gradient(90deg, #1D4ED8, #3B82F6); }

.sdn-attendees-list { display: flex; flex-direction: column; gap: 10px; }

.sdn-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 13px;
  border: 1.5px solid var(--border);
  border-radius: 14px;
  background: #FFFFFF;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.sdn-row-mine { border-color: var(--gold); background: #FFFBEB; }
.sdn-row-present { border-color: #86EFAC; background: #F0FDF4; }

.sdn-row-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}

.sdn-row-identity {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.sdn-row-name-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.sdn-row-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.sdn-dual-coche {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed #E2E8F0;
  width: 100%;
}
.sdn-dual-coche-single {
  grid-template-columns: 1fr;
}

.sdn-coche-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1.5px solid #CBD5E1;
  background: #F8FAFC;
  color: #334155;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: all 0.14s ease;
}
.sdn-coche-box {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid #94A3B8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 900;
  color: #FFFFFF;
  flex-shrink: 0;
}
.sdn-coche-confirm.checked {
  background: #EFF6FF;
  border-color: #2563EB;
  color: #1D4ED8;
}
.sdn-coche-confirm.checked .sdn-coche-box {
  background: #2563EB;
  border-color: #2563EB;
}
.sdn-coche-event.checked {
  background: #ECFDF5;
  border-color: #007229;
  color: #065F46;
}
.sdn-coche-event.checked .sdn-coche-box {
  background: #007229;
  border-color: #007229;
}

.sdn-confirmed-chip {
  background: #DBEAFE;
  color: #1E40AF;
  border: 1px solid #93C5FD;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 999px;
}

.sdn-row-num {
  min-width: 40px;
  height: 36px;
  padding: 0 7px;
  border-radius: 10px;
  background: #111315;
  color: #FDE68A;
  font-weight: 900;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sdn-row-name {
  font-weight: 900;
  font-size: 1.02rem;
  line-height: 1.35;
  color: var(--text);
  word-break: break-word;
  overflow-wrap: anywhere;
}

.sdn-mine-badge {
  background: var(--gold);
  color: #111315;
  font-size: 0.72rem;
  font-weight: 900;
  padding: 1px 8px;
  border-radius: 999px;
}

.sdn-present-chip {
  background: #DCFCE7;
  color: #166534;
  border: 1px solid #86EFAC;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 999px;
}

/* Telegram Photo-Spoiler Style Pill */
.sdn-tg-spoiler {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.25);
  padding: 0;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  vertical-align: middle;
  max-width: 100%;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.22);
  transition: transform 0.12s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.sdn-tg-spoiler:active { transform: scale(0.97); }
.sdn-tg-spoiler-admin {
  border: 1.5px solid rgba(212, 175, 55, 0.85);
  box-shadow: 0 4px 14px rgba(212, 175, 55, 0.28);
}
.sdn-tg-spoiler-admin .sdn-tg-pill-overlay {
  background: rgba(180, 83, 9, 0.82);
  color: #FEF3C7;
}

.sdn-btn-hide-all {
  background: #334155;
  color: #F8FAFC;
  border: 1px solid #475569;
}
.sdn-btn-hide-all:hover { background: #1E293B; }

.sdn-admin-reveal-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 12px;
  margin-bottom: 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);
  border: 1px solid #FCD34D;
}
.sdn-admin-reveal-status {
  font-size: 0.83rem;
  font-weight: 800;
  color: #78350F;
  line-height: 1.45;
}
.sdn-admin-reveal-btns {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.sdn-mini-action-btn {
  border: none;
  border-radius: 999px;
  padding: 5px 12px;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.1s ease, opacity 0.12s ease;
}
.sdn-mini-action-btn:active { transform: scale(0.95); }
.sdn-mini-action-reveal {
  background: #111315;
  color: #FDE68A;
}
.sdn-mini-action-hide {
  background: #FFFFFF;
  color: #334155;
  border: 1px solid #CBD5E1;
}

.sdn-reveal-one-chip,
.sdn-hide-one-chip {
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 9px;
  border-radius: 999px;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.1s ease, background 0.12s ease;
}
.sdn-reveal-one-chip:active,
.sdn-hide-one-chip:active { transform: scale(0.94); }
.sdn-reveal-one-chip {
  background: #FEF3C7;
  color: #92400E;
  border: 1px solid #F59E0B;
}
.sdn-reveal-one-chip:hover { background: #FDE68A; }
.sdn-hide-one-chip {
  background: #F1F5F9;
  color: #475569;
  border: 1px solid #CBD5E1;
}
.sdn-hide-one-chip:hover { background: #E2E8F0; }

.sdn-meta-note-hidden {
  background: #FFFBEB;
  border-color: #FDE68A;
  color: #92400E;
}

.sdn-tg-canvas { width: 176px; max-width: 100%; height: 34px; display: block; }

.sdn-tg-pill-overlay {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}

.sdn-row-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--muted);
  font-weight: 700;
}

.sdn-meta-chip {
  background: #F4F4F5;
  border: 1px solid #E4E4E7;
  padding: 2px 8px;
  border-radius: 8px;
  white-space: nowrap;
}

.sdn-meta-total {
  background: #ECFDF5;
  border-color: #A7F3D0;
  color: #065F46;
}
.sdn-checkin-time { color: var(--green); font-size: 0.78rem; }

.sdn-admin-comment {
  background: #FFFBEB;
  border-right: 3px solid var(--gold);
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #713F12;
  word-break: break-word;
}
.sdn-admin-comment span { font-weight: 800; }

.sdn-row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.sdn-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1.5px solid #E4E4E7;
  background: #FAFAFA;
  cursor: pointer;
  font-size: 0.98rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.12s ease, border-color 0.12s ease, transform 0.1s ease;
}
.sdn-icon-btn:active { transform: scale(0.93); }
.sdn-icon-edit { background: #FEFCE8; border-color: #FDE047; }
.sdn-icon-edit:hover { background: #FEF9C3; border-color: #FACC15; }
.sdn-icon-del { background: #FEF2F2; border-color: #FECACA; }
.sdn-icon-del:hover { background: #FEE2E2; border-color: #F87171; }

.sdn-empty-state { text-align: center; padding: 36px 16px; color: var(--muted); }
.sdn-empty-icon { font-size: 2.4rem; margin-bottom: 8px; }

/* Compact Live Summary Panel */
.sdn-section-tight { margin-bottom: 16px; }

.sdn-summary-panel {
  background: linear-gradient(145deg, #111315 0%, #1C232D 100%);
  color: #FFFFFF;
  border-radius: 18px;
  padding: 14px 16px;
  border: 1.5px solid rgba(212, 175, 55, 0.45);
  box-shadow: 0 10px 26px rgba(17, 19, 21, 0.18);
}

.sdn-summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.sdn-summary-title-group { display: flex; align-items: center; gap: 8px; }
.sdn-summary-title-group h2 { margin: 0; font-size: 1rem; font-weight: 900; }

@keyframes sdnPulseDot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.35); opacity: 0.6; }
}
.sdn-live-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #22C55E;
  box-shadow: 0 0 8px #22C55E;
  animation: sdnPulseDot 1.6s infinite;
}
.sdn-live-dot-warn {
  background: #F59E0B;
  box-shadow: 0 0 8px #F59E0B;
}

.sdn-sync-badge {
  font-size: 0.74rem;
  font-weight: 800;
  background: rgba(34, 197, 94, 0.16);
  color: #86EFAC;
  border: 1px solid rgba(34, 197, 94, 0.4);
  padding: 4px 11px;
  border-radius: 999px;
  font-family: inherit;
}
.sdn-sync-btn {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: background 0.15s ease, transform 0.12s ease;
}
.sdn-sync-btn:hover:not(:disabled) {
  background: rgba(34, 197, 94, 0.28);
  transform: translateY(-1px);
}
.sdn-sync-badge-warn {
  background: rgba(245, 158, 11, 0.18);
  color: #FDE68A;
  border-color: rgba(245, 158, 11, 0.45);
}
.sdn-sync-time {
  opacity: 0.85;
  font-weight: 700;
}

.sdn-summary-grid-compact {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.sdn-stat-card {
  border-radius: 12px;
  padding: 8px 6px;
  text-align: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.sdn-stat-red { border-top: 3px solid var(--red); }
.sdn-stat-dark { border-top: 3px solid #94A3B8; }
.sdn-stat-gold { border-top: 3px solid var(--gold); }
.sdn-stat-green { border-top: 3px solid #22C55E; background: rgba(0, 114, 41, 0.22); }

.sdn-stat-label { display: block; font-size: 0.72rem; color: #CBD5E1; font-weight: 700; }
.sdn-stat-val { display: block; font-size: 1.38rem; font-weight: 900; line-height: 1.15; margin-top: 2px; color: #FFFFFF; }

.sdn-split-tallies {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.sdn-split-tallies-single {
  grid-template-columns: 1fr;
}

.sdn-tally-group {
  border-radius: 11px;
  padding: 8px 11px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sdn-tally-group-confirm {
  background: rgba(37, 99, 235, 0.18);
  border: 1px solid rgba(96, 165, 250, 0.35);
  color: #DBEAFE;
}
.sdn-tally-group-event {
  background: rgba(0, 114, 41, 0.24);
  border: 1px solid rgba(74, 222, 128, 0.35);
  color: #DCFCE7;
}
.sdn-tally-group-title {
  font-size: 0.76rem;
  font-weight: 900;
}
.sdn-tally-pair {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.76rem;
}

/* Ultra-Compact Mini Executive Office Strip (خط صغير خالص في الأسفل) */
.sdn-exec-mini-box {
  background: #FFFFFF;
  border: 1px solid var(--border);
  border-top: 3px solid var(--gold);
  border-radius: 14px;
  padding: 10px 12px;
  box-shadow: 0 3px 10px rgba(17, 19, 21, 0.04);
}

.sdn-exec-mini-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 900;
  color: var(--text);
  margin-bottom: 7px;
  padding-bottom: 6px;
  border-bottom: 1px dashed #E4E4E7;
}

.sdn-exec-mini-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 5px 8px;
}

.sdn-exec-mini-chip {
  font-size: 0.7rem;
  line-height: 1.35;
  background: #FAF8F4;
  border: 1px solid #E4E4E7;
  border-radius: 8px;
  padding: 2px 7px;
  color: var(--text);
  white-space: nowrap;
}
.sdn-exec-mini-chip em {
  font-style: normal;
  color: var(--muted);
  font-weight: 700;
}
.sdn-exec-mini-chip strong {
  font-weight: 900;
  color: #111315;
}

/* Footer */
.sdn-footer {
  background: #0B0F14;
  color: #FFFFFF;
  padding: 34px 0 36px;
  border-top: 4px solid var(--green);
}

.sdn-closing-box {
  text-align: center;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.sdn-closing-flags {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 8px;
}

.sdn-hababkom { margin: 0; font-size: 1.75rem; font-weight: 900; color: #FDE68A; }
.sdn-media-office { margin: 0; font-size: 1rem; color: #CBD5E1; font-weight: 700; }

.sdn-designer-bar {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.sdn-r-logo-btn {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  transition: transform 0.2s ease;
}
.sdn-r-logo-btn:hover { transform: scale(1.04); }

/* Modals */
.sdn-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(11, 15, 20, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.sdn-modal {
  width: 100%;
  max-width: 440px;
  background: #FFFFFF;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

.sdn-modal-head {
  background: #111315;
  color: #FFFFFF;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sdn-modal-head h3 { margin: 0; font-size: 1.05rem; font-weight: 800; }

.sdn-modal-close {
  border: none;
  background: rgba(255, 255, 255, 0.14);
  color: #FFFFFF;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 900;
}

.sdn-modal-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.sdn-modal-desc { margin: 0; font-size: 0.9rem; color: var(--muted); }
.sdn-modal-actions { display: flex; gap: 10px; justify-content: flex-start; flex-wrap: wrap; }
.sdn-checkbox-inline { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 0.92rem; cursor: pointer; }
.sdn-backup-row { display: flex; gap: 10px; flex-wrap: wrap; }

@media (max-width: 820px) {
  .sdn-dual-progress,
  .sdn-split-tallies { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .sdn-info-grid,
  .sdn-counters-row { grid-template-columns: 1fr; }
  .sdn-summary-grid-compact { grid-template-columns: repeat(2, 1fr); }
  .sdn-card { padding: 16px 12px; }
  .sdn-row { padding: 11px 11px; }
  .sdn-search-input { width: 100%; max-width: 100%; }
  .sdn-admin-controls { flex-direction: column; align-items: stretch; }
  .sdn-list-header-actions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }
  .sdn-list-header-actions > .sdn-btn:only-child,
  .sdn-list-header-actions > .sdn-btn:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  .sdn-list-header-actions .sdn-btn {
    width: 100%;
    padding: 9px 10px;
    font-size: 0.84rem;
  }
}

.sdn-print-sheet {
  display: none;
}

@media print {
  @page {
    size: A4 portrait;
    margin: 9mm 8mm;
  }

  html,
  body {
    background: #FFFFFF !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .sdn-root {
    background: #FFFFFF !important;
    color: #000000 !important;
    min-height: auto !important;
    overflow: visible !important;
    line-height: 1.3 !important;
  }

  .sdn-top-ribbon,
  .sdn-toast,
  .sdn-hero,
  .sdn-main,
  .sdn-footer,
  .sdn-modal-backdrop {
    display: none !important;
  }

  .sdn-print-sheet {
    display: block !important;
    width: 100%;
    direction: rtl;
    color: #111111;
    background: #FFFFFF;
    font-family: 'Cairo', 'Tajawal', system-ui, -apple-system, 'Segoe UI', sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .sdn-print-accent {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    height: 3px;
    margin-bottom: 6px;
  }

  .sdn-print-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 5px;
    border-bottom: 1.5px solid #111111;
    margin-bottom: 5px;
  }

  .sdn-print-title-block {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .sdn-print-title {
    margin: 0;
    font-size: 13px;
    font-weight: 900;
    color: #000000;
    line-height: 1.2;
  }

  .sdn-print-subtitle {
    font-size: 9px;
    font-weight: 600;
    color: #333333;
    line-height: 1.25;
  }

  .sdn-print-event-meta {
    text-align: left;
    font-size: 8.5px;
    font-weight: 700;
    color: #222222;
    line-height: 1.35;
  }

  .sdn-print-stats-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: #F4F5F7;
    border: 0.75px solid #999999;
    border-radius: 3px;
    padding: 3px 8px;
    margin-bottom: 6px;
    font-size: 9px;
    color: #111111;
  }

  .sdn-print-stats-bar strong {
    font-weight: 900;
    color: #000000;
  }

  .sdn-print-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 9.5px;
    color: #000000;
  }

  .sdn-print-table thead {
    display: table-header-group;
  }

  .sdn-print-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .sdn-print-table th,
  .sdn-print-table td {
    border: 0.75px solid #444444;
    padding: 2.5px 4px;
    vertical-align: middle;
    line-height: 1.25;
  }

  .sdn-print-table thead th {
    background: #E8ECF0;
    font-weight: 800;
    font-size: 9px;
    text-align: center;
    color: #000000;
    padding: 4px 3px;
    border-bottom: 1.4px solid #111111;
  }

  .sdn-print-table thead th.col-name,
  .sdn-print-table thead th.col-notes {
    text-align: right;
    padding-right: 6px;
  }

  .sdn-print-table tbody tr:nth-child(even) {
    background: #F9FAFB;
  }

  .sdn-print-table .col-regno {
    width: 38px;
    text-align: center;
    color: #000000;
    font-size: 9.5px;
    font-weight: 800;
  }

  .sdn-print-table .col-name {
    width: auto;
    text-align: right;
    padding-right: 6px;
    font-size: 10px;
    font-weight: 700;
    color: #000000;
    word-break: break-word;
  }

  .sdn-print-table .col-num {
    width: 32px;
    text-align: center;
    font-size: 9.5px;
    font-weight: 600;
  }

  .sdn-print-table .col-total {
    width: 42px;
    font-weight: 900;
  }

  .sdn-print-table tbody td.col-total {
    background: #F3F4F6;
  }

  .sdn-print-table .col-coche {
    text-align: center;
    padding: 2px 2px;
  }

  .sdn-print-table .col-coche-yes {
    width: 50px;
  }

  .sdn-print-table .col-coche-no {
    width: 40px;
  }

  .sdn-print-table .col-notes {
    width: 16%;
    text-align: right;
    font-size: 8.5px;
    color: #333333;
    padding-right: 5px;
    word-break: break-word;
  }

  .sdn-print-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    white-space: nowrap;
  }

  .sdn-print-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 11px;
    height: 11px;
    border: 1.3px solid #111111;
    border-radius: 1.5px;
    background: #FFFFFF;
    font-size: 9px;
    font-weight: 900;
    line-height: 1;
    color: #000000;
    flex-shrink: 0;
  }

  .sdn-print-check-lbl {
    font-size: 8.5px;
    font-weight: 700;
    color: #111111;
  }

  .sdn-print-total-row td {
    background: #E8ECF0 !important;
    font-weight: 900 !important;
    border-top: 1.4px solid #111111;
    padding: 4px 4px;
    font-size: 9.5px;
  }

  .sdn-print-empty {
    text-align: center;
    padding: 14px;
    font-size: 10px;
    color: #555555;
  }

  .sdn-print-footer {
    margin-top: 8px;
    padding-top: 6px;
    border-top: 1px dashed #666666;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .sdn-print-sign-row {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 9px;
    font-weight: 700;
    color: #111111;
    margin-bottom: 4px;
  }

  .sdn-print-foot-note {
    text-align: center;
    font-size: 8px;
    color: #555555;
  }
}
`;

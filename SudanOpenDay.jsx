import React, { useState, useEffect, useRef, useMemo } from "react";

// ============================================================================
// اليوم السوداني المفتوح - الجمعية السودانية بمدينة بيزنسون
// Sudan Open Day - Besançon (09/01/2027)
// Designer: rahamtallah | WhatsApp: +33767747072
// Live Shared Sync: GitHub Archive + ntfy.sh Real-Time Event Log + E2E RSA-OAEP
// ============================================================================

const STORAGE_KEY = "sdn_besancon_2027_registrations_v2";
const PENDING_OPS_KEY = "sdn_besancon_2027_pending_ops_v2";
const MY_REG_KEY = "sdn_besancon_2027_my_registration_v2";
const CLOUD_URL_KEY = "sdn_besancon_2027_custom_cloud_v2";

const WHATSAPP_NUMBER = "33767747072";
const WHATSAPP_DISPLAY = "+33767747072";
const DESIGNER_HANDLE = "rahamtall1h";
const DESIGNER_NAME = "rahamtallah";

const PUBLIC_PAGE_URL = "https://komibasher7-boop.github.io/sudan-open-day/";
const GITHUB_OWNER = "komibasher7-boop";
const GITHUB_REPO = "sudan-open-day";
const ARCHIVE_RAW_URL = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/main/data/registrations.json`;
const ARCHIVE_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/data/registrations.json`;
const NTFY_TOPIC = "sdn-besancon-2027-e2f394a291529202";
const NTFY_BASE_URL = `https://ntfy.sh/${NTFY_TOPIC}`;

// Public RSA-OAEP-2048 key (encrypts attendee name & private comment before sync)
const RSA_PUB_SPKI_B64 =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwk9zJoEiTbPXQSQCXXtVaqDrOsriP3IQHrFhGQMUI/q7+Wddy99XP72NMUSdypxqM27PWLUvQ2B5HD2hqqPhzyuisbr9rv2SXcVja3XwPAtoC135SCF6c0g+198ibLg0JtmIhmepTFG98blHU9ufYnfOSbaXHc046Hu4Ff7yQbSJhs0xVGpWPqfCWncqYqXo6g4ZOFvbGQNz+cVc7RUQZsNX62Vj1lpJFLgeBBGXAKsuOshL8fu5hCZHd0rnvz08qvWSxWwHEGZBjzB9fumlIMdnIFYenHsk9PbRFXe0INRWhzAQ84trtpfiFJeGWYlU6tFmEJdrZmMLEK+47tFckQIDAQAB";

// AES-256-GCM PBKDF2-encrypted Admin bundle (unlocks ONLY with sdn2027 / SDN2027)
const ADMIN_ENC_SALT_B64 = "kiAnfILmHWcbeHPeLMZ22g==";
const ADMIN_ENC_IV_B64 = "AQUT351Ve0aQBVUK";
const ADMIN_ENC_BUNDLE_B64 =
  "CftazmXppN3KzO+h0uhZ6C72Icqo+ed93gqvcNGXej7Yz82DnK2e8JBJEAwBGyFv2HCUaQIaUfxJwYMab/s5C/EynzJ1SJ2YrED7v/SFvHywq/yM7GxRpu1UoZzGDJLluZJDYdwZaKeryaXXRscWf74FczUUxouAI/F2tp1K8vWSq54XvYUF5kVrokMw2RHOYfaeMI1cM+cq8C8BwF4cM0s3/dShfvBbpWRc8NlAegEWQxNcdxQuWXMh9QJMQb3dKFeCqZRAEk2RlzcVTgggGMIGSL3S/iGZr+LYMou8tpzLAwbaYFTtHsRw2nTxhY3N6s+fpifsMeWj8+z7E9P7twmV+1NCmBxeQiZZKDd1ZGTz5xS4mOAmVLo8vxRQwQf/BHy2baOf5IEI8sUFBvwbgUh6cj2kZHRtmfdbDAfG5Rcp0ItqJNvgnP/cndGvz0O6i2W5EXRv+dsrDk7vcBxRfU3Y06z3emeJQwK6Zubiq8+HEfueaKfo7AE2KNVVJXV4/EmX04YvcxK0vQ5zI9Fncbvj6tOBSBXihSXucHTKbvwR9U2wBaxNez3QnIuX8Fu/u3aIf86Gyxb+VPq74nOqc4FRvFnnmpr5pZkF3N//yG0km0LTgQKQtHUvLuo1uAUevDKL2ioTZvsuT86h4eiNjEtSmqGX2n7U4O2g3lz/RlGtpX7Cdi6sOMYhaAeE3XjFB6FJe1bpJFQJmMb6BWSB8J07ohWJOjA9/v9f2Bl4fhNl1nil/IP/qGC1h3jojgVRm7ETuX+egtr/BQpzAi8wylLmacm5rn4Q0FUyqzBlRefWthE1YhhQZTNjjh+EQUuumR4wQSKvTSm3h7CkhyuA/BHZnFbhoN1Wgfx8Qpzu6RgHIZL3SnagENnXpBGzvOjvob04kQREeBA07vbU5JrXuXxZgeSS4EkSyLI9F8qJlyyF8ntGGJy9YvmkO716uBBTUQEfOEbjQ2zk6Dty668WGAGE56Dqy8VDz+iwX7D+U377AR+JGJH6MGuWSnk8v34GlbjXpjXBafh+5pxmcH1r6IJDvfsNpw0SGYOqpXUgTxEQl3kHPFYTRekEW/Ufur4mOajVdjy1NaD4TxrWIzga20oQNat2exFvSy/L1ewxAaY4L6RDlcSH2q3BfreTrLrUbqYewRwEA8u7zwxBK+lN30WquAmgdOHD5brujuVakeAQ6J6T2AyuLe10YgGknojXOyIdvh8V8u83pUqz2b5AxWWHQJ303jqR+v/bCtLe3x9YaWw+buFPdWvfCHd34PdALe5uhZIMkIhaxNGjBwFPGlqEB9eH/zOZL3d89ZhiciKY7j8YubYmk6MmbwGmmuz9y3n6K0Oiok7vLMkumIlet1Z+g8x5C7AuLF5JBt0rhKOlF+dJHctgkx3+/MEBrhYHyoEv4wvxE60C9EKWM0/L+rP6wyEb4L4Lcm67dlNKflOj4Nr4zU2G87oUZiy0eUb/ODjdDykgB1YgjPKV9H72UTGzZtv1ZhvOXMPE+9fMIYkGkIqjJU+WR/Ji1T7+ag+RcZfDgdjARqszYY7JJ+pLzaMVOcFwOmmZ+Gx7f9xDwKdQSMUdr9j17nk5IQgvPLSqgJ2ete3Nmfw4I9Y/u74B52GAA59cBiAWH8VmcccU2uGDGoiGU9Tz3nSnM53PnxyS2DpwmWGNh3a7VPuhDdBVMdrkJFvce4s62Jah0OQQdm6Q4b0/cU/h5LDSR6pqYev2duhGIg5v3CRJG1bMgyG5X0IN1htIOHcFpBsL7cKvajJwhIDzW2Z/zZtF+KNeM4KIEybqAR2KyhDzwxxGXbbJmY5WDeKAK6WAB4aihCaKDliKpON9xc5fRtU/uXEt//WViF42Cz5awM3i0+USydrwgKosxiJ8uJrizFk7BSrQY4y3f/o8oHcwPFIBKGRriC9y8eu0CEmLvZXhJPaezIEt386AzPyrPkwM7Dh1dDUZXRH+wtoWmNB5Uh/qQryP76jBe8S1zRi0QgQ6cDnLQyVc66RTEQO+ZBYtAujTK/XATbsdOdhBz0veXaukIJxWZeuQQxLsG4HVJmL5GHjTIwqGExumExysrbxkmsuT8CMCWm3i4UFqTA2ISAI2S5b4I7n7oQGkRNcoq9CE8v+jmXBpfwG1SUEvFKUmviOADjYP6f8VmgOU63ULbtrtUrfcV9kMdKbJ8kGDaA5/ysu0aDlWAh/z9TLvsNYZw9XZuTb6qddaDETu5QHBLfh8I4H34nEtPemcTj7ankjc19xFw+2YX+QBT7qZLoFIZb0+rR11su9R5y7dQ7RNTQ==";

const ADMIN_TOKEN_SHA256 =
  "1d37c4c8dc3ea7da7adb6b43abd30a4ea4127a911ff28f867dec11dce17d3037";

const EVENT_DATE_ISO = "2027-01-09T12:00:00+01:00";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=SALLE+BATTANT+48+rue+Battant+Besancon";

const PROGRAM_ITEMS = [
  {
    icon: "🎵",
    title: "فقرات غنائية",
    desc: "أغاني وطرب سوداني أصيل يعيد لنا دفء الوطن وبهجته",
    accent: "#D21034",
  },
  {
    icon: "💬",
    title: "دردشات جماعية",
    desc: "وونسة دافئة ومفتوحة في هموم البلد وأخبار الأهل والأحباب",
    accent: "#007229",
  },
  {
    icon: "🤝",
    title: "تلاقي وتعارف",
    desc: "نقرّب المسافات بيننا ونقوّي أواصر الأخوة والترابط الاجتماعي",
    accent: "#B8860B",
  },
  {
    icon: "🌿",
    title: "ترحيب بالقادمين الجدد",
    desc: "نحتفي بمن انضموا إلينا في مدينة بيزنسون مؤخراً — حبابكم عشرة",
    accent: "#111315",
  },
];

// ============================================================================
// WebCrypto E2E Helpers (RSA-OAEP encrypt for public, PBKDF2+AES unlock for Admin)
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
    return "plain:" + btoa(unescape(encodeURIComponent(payload)));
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
    if (encStr.startsWith("plain:")) {
      const json = decodeURIComponent(escape(atob(encStr.slice(6))));
      return JSON.parse(json);
    }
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
  const norm = String(password || "").trim().toLowerCase();
  if (!hasWebCrypto()) {
    if (norm === "sdn2027") {
      return { privKey: null, adminToken: "" };
    }
    throw new Error("bad_password");
  }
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

// ============================================================================
// Deterministic Event-Log Reducer (zero overwrites, zero lost registrations!)
// ============================================================================
async function reduceEventLog(archiveObj, events) {
  const baseRegistrations = Array.isArray(archiveObj)
    ? archiveObj
    : archiveObj?.registrations || [];
  const map = new Map();
  const deletedIds = new Set(
    Array.isArray(archiveObj?.deletedIds) ? archiveObj.deletedIds : []
  );
  let maxNumber = Number(archiveObj?.lastNumber) || 0;

  for (const r of baseRegistrations) {
    if (!r || !r.id) continue;
    map.set(r.id, { ...r });
    if (Number(r.number) > maxNumber) maxNumber = Number(r.number);
  }

  const sorted = [...(events || [])]
    .filter((ev) => ev && ev.op && ev.id)
    .sort((a, b) => (a.ts || 0) - (b.ts || 0) || String(a.id).localeCompare(String(b.id)));

  // Pre-verify admin tokens once
  const validTokens = new Set();
  for (const ev of sorted) {
    if (ev.at && !validTokens.has(ev.at)) {
      const h = await sha256Hex(ev.at);
      if (h === ADMIN_TOKEN_SHA256) validTokens.add(ev.at);
    }
  }

  // First collect any valid deletes in this event stream
  for (const ev of sorted) {
    if (ev.op === "delete" && validTokens.has(ev.at)) {
      deletedIds.add(ev.id);
    }
  }

  for (const ev of sorted) {
    if (ev.op === "add") {
      if (!map.has(ev.id) && !deletedIds.has(ev.id)) {
        maxNumber += 1;
        map.set(ev.id, {
          id: ev.id,
          number: maxNumber,
          enc: ev.enc || "",
          adults: Math.max(1, Math.min(30, parseInt(ev.adults, 10) || 1)),
          children: Math.max(0, Math.min(30, parseInt(ev.children, 10) || 0)),
          hasComment: Boolean(ev.hasComment),
          present: Boolean(ev.present && validTokens.has(ev.at)),
          checkedInAt:
            ev.present && validTokens.has(ev.at)
              ? ev.checkedInAt || new Date(ev.ts || Date.now()).toISOString()
              : null,
          createdAt: new Date(ev.ts || Date.now()).toISOString(),
        });
      }
    } else if (ev.op === "checkin" && validTokens.has(ev.at)) {
      const existing = map.get(ev.id);
      if (existing) {
        existing.present = Boolean(ev.present);
        existing.checkedInAt = ev.present
          ? ev.checkedInAt || new Date(ev.ts || Date.now()).toISOString()
          : null;
      }
    } else if (ev.op === "edit" && validTokens.has(ev.at)) {
      const existing = map.get(ev.id);
      if (existing) {
        if (ev.enc) existing.enc = ev.enc;
        if (ev.adults !== undefined)
          existing.adults = Math.max(1, Math.min(30, parseInt(ev.adults, 10) || 1));
        if (ev.children !== undefined)
          existing.children = Math.max(0, Math.min(30, parseInt(ev.children, 10) || 0));
        if (ev.hasComment !== undefined) existing.hasComment = Boolean(ev.hasComment);
      }
    } else if (ev.op === "delete" && validTokens.has(ev.at)) {
      map.delete(ev.id);
      deletedIds.add(ev.id);
    }
  }

  return {
    registrations: Array.from(map.values()).sort((a, b) => a.number - b.number),
    lastNumber: maxNumber,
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
function WhatsAppIcon({ size = 18 }) {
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
// Telegram-Style Animated Sparkling Spoiler Veil
// ============================================================================
function TelegramSpoiler({ onClick, seed = 1 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = 148;
    const height = 28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    let s = (seed * 9301 + 49297) % 233280;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    const particles = Array.from({ length: 62 }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: 0.7 + rand() * 1.45,
      vx: (rand() - 0.5) * 0.28,
      vy: (rand() - 0.5) * 0.22,
      phase: rand() * Math.PI * 2,
      speed: 0.04 + rand() * 0.06,
      tint: rand() > 0.8 ? "#D4AF37" : rand() > 0.45 ? "#FFFFFF" : "#CBD5E1",
    }));

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "rgba(30, 41, 59, 0.88)");
      grad.addColorStop(0.5, "rgba(51, 65, 85, 0.9)");
      grad.addColorStop(1, "rgba(30, 41, 59, 0.88)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(14, 9, 44, 10);
      ctx.fillRect(66, 9, 58, 10);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const alpha = 0.22 + 0.75 * ((Math.sin(p.phase) + 1) / 2);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.tint;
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

  return (
    <button
      type="button"
      onClick={onClick}
      className="sdn-tg-spoiler"
      title="الاسم مخفي — اضغط لإدخال كلمة سر الأدمن وإظهار الأسماء"
    >
      <canvas ref={canvasRef} className="sdn-tg-canvas" />
      <span className="sdn-tg-lock-tag" aria-hidden="true">
        🔒 مخفي
      </span>
    </button>
  );
}

// ============================================================================
// Animated JavaScript Canvas Emblem for Letter "R" (Designer: rahamtallah)
// ============================================================================
function AnimatedRLogo() {
  const canvasRef = useRef(null);
  const boostRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = 84;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const sparks = Array.from({ length: 20 }, (_, i) => ({
      angle: (i / 20) * Math.PI * 2,
      radius: 27 + (i % 3) * 4.5,
      speed: (i % 2 === 0 ? 1 : -1) * (0.015 + (i % 4) * 0.005),
      size: 1.4 + (i % 3) * 0.7,
      color:
        i % 4 === 0
          ? "#D21034"
          : i % 4 === 1
          ? "#00A844"
          : i % 4 === 2
          ? "#F5D061"
          : "#FFFFFF",
    }));

    let t = 0;
    let rafId;

    const render = () => {
      t += 0.025 + boostRef.current * 0.06;
      boostRef.current *= 0.94;
      ctx.clearRect(0, 0, size, size);

      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
      bg.addColorStop(0, "#1E293B");
      bg.addColorStop(0.75, "#0B0F17");
      bg.addColorStop(1, "#000000");
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();

      const arcColors = ["#D21034", "#FFFFFF", "#007229", "#D4AF37"];
      arcColors.forEach((color, idx) => {
        const start = t * 1.1 + idx * (Math.PI / 2);
        ctx.beginPath();
        ctx.arc(cx, cy, 35, start, start + Math.PI / 3.1);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.stroke();
      });

      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, 27, -t * 0.9, -t * 0.9 + Math.PI * 2);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      for (const sp of sparks) {
        sp.angle += sp.speed * (1 + boostRef.current * 3.5);
        const r = sp.radius + Math.sin(t * 2 + sp.angle) * 2;
        const x = cx + Math.cos(sp.angle) * r;
        const y = cy + Math.sin(sp.angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, sp.size, 0, Math.PI * 2);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + sp.angle);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(cx, cy + 1);
      const scalePulse = 1 + Math.sin(t * 2.2) * 0.055 + boostRef.current * 0.14;
      const tilt = Math.sin(t * 1.4) * 0.06;
      ctx.scale(scalePulse, scalePulse);
      ctx.rotate(tilt);

      const textGrad = ctx.createLinearGradient(-14, -18, 16, 18);
      textGrad.addColorStop(0, "#FFF6D6");
      textGrad.addColorStop(0.45, "#F2C94C");
      textGrad.addColorStop(0.75, "#D21034");
      textGrad.addColorStop(1, "#00A844");

      ctx.shadowColor = "rgba(242, 201, 76, 0.75)";
      ctx.shadowBlur = 12 + Math.sin(t * 3) * 4;
      ctx.font = "900 36px 'Cairo', 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = textGrad;
      ctx.fillText("R", 0, 1);

      ctx.shadowBlur = 0;
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.strokeText("R", 0, 1);
      ctx.restore();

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
      title="بصمة المصمم rahamtallah — اضغط لتحفيز الحركة"
      aria-label="شعار حرف R المتحرك للمصمم rahamtallah"
    >
      <canvas ref={canvasRef} style={{ width: 84, height: 84, display: "block" }} />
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

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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
// Main Component: SudanOpenDay
// ============================================================================
export default function SudanOpenDay() {
  // Persisted registrations (cloud-synced + cached locally)
  const [registrations, setRegistrations] = useState(() =>
    safeLoadJSON(STORAGE_KEY, [])
  );
  // Current user's own locked local copy: { id, name, comment }
  const [myLocalReg, setMyLocalReg] = useState(() =>
    safeLoadJSON(MY_REG_KEY, null)
  );
  // Pending offline ops queue (flushed automatically when online)
  const pendingOpsRef = useRef(safeLoadJSON(PENDING_OPS_KEY, []));

  // Cloud sync state
  const [syncState, setSyncState] = useState("جاري المزامنة...");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registration Form State
  const [nameInput, setNameInput] = useState("");
  const [adultsInput, setAdultsInput] = useState(1);
  const [childrenInput, setChildrenInput] = useState(0);
  const [commentInput, setCommentInput] = useState("");
  const [formError, setFormError] = useState("");
  const [justConfirmed, setJustConfirmed] = useState(false);

  // Admin State + Decrypted Cache
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCreds, setAdminCreds] = useState(null); // { privKey, adminToken }
  const [decryptedMap, setDecryptedMap] = useState({}); // id -> { name, comment }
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

  const [showAddModal, setShowAddModal] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualAdults, setManualAdults] = useState(1);
  const [manualChildren, setManualChildren] = useState(0);
  const [manualComment, setManualComment] = useState("");
  const [manualPresent, setManualPresent] = useState(true);

  const [showBackupModal, setShowBackupModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Countdown to Saturday 09/01/2027 12:00 Besançon
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    started: false,
  });

  // Refs for latest archive & live events
  const archiveBaseRef = useRef({ registrations: [], lastNumber: 0, deletedIds: [] });
  const liveEventsRef = useRef([]);
  const [lastAssignedNum, setLastAssignedNum] = useState(0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Countdown ticker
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

  // Recompute merged registrations from archive + live events + pending offline ops
  const recomputeState = async () => {
    const combinedEvents = [
      ...liveEventsRef.current,
      ...pendingOpsRef.current,
    ];
    const reduced = await reduceEventLog(archiveBaseRef.current, combinedEvents);
    setRegistrations(reduced.registrations);
    setLastAssignedNum(reduced.lastNumber);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reduced.registrations));
    } catch {
      // ignore
    }
    return reduced.registrations;
  };

  // Publish one event to ntfy.sh with automatic offline queue fallback
  const publishEvent = async (ev) => {
    // Optimistically apply immediately so UI feels instant
    pendingOpsRef.current = [...pendingOpsRef.current, ev];
    try {
      localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(pendingOpsRef.current));
    } catch {
      // ignore
    }
    await recomputeState();

    // Send to ntfy.sh cloud log
    try {
      const res = await fetch(NTFY_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(ev),
      });
      if (res.ok) {
        liveEventsRef.current = [...liveEventsRef.current, ev];
        pendingOpsRef.current = pendingOpsRef.current.filter(
          (p) => !(p.id === ev.id && p.op === ev.op && p.ts === ev.ts)
        );
        try {
          localStorage.setItem(
            PENDING_OPS_KEY,
            JSON.stringify(pendingOpsRef.current)
          );
        } catch {
          // ignore
        }
        setSyncState("متصل ومزامن لحظياً ✓");
        return true;
      }
    } catch {
      setSyncState("محفوظ محلياً (سيُرسل تلقائياً عند عودة الإنترنت)");
    }
    return false;
  };

  // Flush any queued offline events when connection returns
  const flushPendingOps = async () => {
    if (!pendingOpsRef.current.length) return;
    const queue = [...pendingOpsRef.current];
    const remaining = [];
    for (const ev of queue) {
      try {
        const res = await fetch(NTFY_BASE_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(ev),
        });
        if (res.ok) {
          liveEventsRef.current = [...liveEventsRef.current, ev];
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
  };

  // Pull permanent GitHub archive + recent ntfy.sh live events
  const syncFromCloud = async (includeArchive = true) => {
    try {
      if (includeArchive) {
        let fetched = null;
        try {
          const rRaw = await fetch(`${ARCHIVE_RAW_URL}?t=${Date.now()}`, {
            cache: "no-store",
          });
          if (rRaw.ok) fetched = await rRaw.json();
        } catch {
          // fallback to GitHub API
        }
        if (!fetched) {
          try {
            const rApi = await fetch(ARCHIVE_API_URL, {
              headers: { Accept: "application/vnd.github.v3.raw" },
              cache: "no-store",
            });
            if (rApi.ok) fetched = await rApi.json();
          } catch {
            // ignore
          }
        }
        if (fetched && Array.isArray(fetched.registrations)) {
          archiveBaseRef.current = {
            registrations: fetched.registrations,
            lastNumber: Number(fetched.lastNumber) || 0,
            deletedIds: Array.isArray(fetched.deletedIds) ? fetched.deletedIds : [],
          };
        }
      }

      // Fetch recent live events from ntfy.sh (last 12h)
      const rLive = await fetch(`${NTFY_BASE_URL}/json?poll=1&since=all`, {
        cache: "no-store",
      });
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
            // skip malformed lines
          }
        }
        liveEventsRef.current = parsed;
      }

      await flushPendingOps();
      await recomputeState();
      setSyncState("متصل ومزامن لحظياً ✓");
    } catch {
      setSyncState("وضع محلي (سيتم التزامن تلقائياً)");
    }
  };

  // Initial sync + real-time EventSource stream + safety polling every 12s
  useEffect(() => {
    let active = true;
    syncFromCloud(true);

    let es = null;
    if (typeof EventSource !== "undefined") {
      try {
        es = new EventSource(`${NTFY_BASE_URL}/sse`);
        es.onmessage = async (msg) => {
          if (!active) return;
          try {
            const wrapper = JSON.parse(msg.data);
            if (wrapper.event === "message" && wrapper.message) {
              const ev = JSON.parse(wrapper.message);
              if (ev && ev.op && ev.id) {
                const exists = liveEventsRef.current.some(
                  (x) => x.id === ev.id && x.op === ev.op && x.ts === ev.ts
                );
                if (!exists) {
                  liveEventsRef.current = [...liveEventsRef.current, ev];
                  await recomputeState();
                }
              }
            }
          } catch {
            // ignore
          }
        };
      } catch {
        // fallback to interval polling
      }
    }

    const onOnline = () => syncFromCloud(true);
    window.addEventListener("online", onOnline);

    const pollIv = setInterval(() => {
      if (active && document.visibilityState !== "hidden") {
        syncFromCloud(false);
      }
    }, 12000);

    const archiveIv = setInterval(() => {
      if (active && document.visibilityState !== "hidden") {
        syncFromCloud(true);
      }
    }, 120000);

    return () => {
      active = false;
      if (es) es.close();
      window.removeEventListener("online", onOnline);
      clearInterval(pollIv);
      clearInterval(archiveIv);
    };
  }, []);

  // Decrypt all entries automatically whenever Admin is unlocked or registrations update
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

  // Persist user's own local registration metadata
  useEffect(() => {
    try {
      if (myLocalReg) {
        localStorage.setItem(MY_REG_KEY, JSON.stringify(myLocalReg));
      } else {
        localStorage.removeItem(MY_REG_KEY);
      }
    } catch {
      // ignore
    }
  }, [myLocalReg]);

  // Next automatic sequential number
  const nextNumber = useMemo(() => {
    const maxFromList = registrations.reduce(
      (max, item) => (item.number > max ? item.number : max),
      0
    );
    return Math.max(maxFromList, lastAssignedNum) + 1;
  }, [registrations, lastAssignedNum]);

  // Current user's own locked registration merged with cloud data
  const myRegistration = useMemo(() => {
    if (!myLocalReg?.id) return null;
    const found = registrations.find((r) => r.id === myLocalReg.id);
    if (!found) return null;
    const dec = isAdmin ? decryptedMap[`${found.id}:${found.enc}`] : null;
    return {
      ...found,
      name: dec?.name || myLocalReg.name || "مسجل",
      comment: dec?.comment ?? myLocalReg.comment ?? "",
    };
  }, [registrations, myLocalReg, isAdmin, decryptedMap]);

  // Helper to get decrypted display info for Admin
  const getDecrypted = (reg) => {
    if (isAdmin) {
      const d = decryptedMap[`${reg.id}:${reg.enc}`];
      if (d) return d;
    }
    if (myLocalReg && myLocalReg.id === reg.id) {
      return { name: myLocalReg.name, comment: myLocalReg.comment || "" };
    }
    return { name: "", comment: "" };
  };

  // Live statistics
  const stats = useMemo(() => {
    let totalAdults = 0;
    let totalChildren = 0;
    let presentGroups = 0;
    let presentAdults = 0;
    let presentChildren = 0;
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
    }

    const totalGroups = registrations.length;
    const totalPeople = totalAdults + totalChildren;
    const presentPeople = presentAdults + presentChildren;
    const absentGroups = totalGroups - presentGroups;
    const absentPeople = totalPeople - presentPeople;
    const presentPercent =
      totalPeople > 0 ? Math.round((presentPeople / totalPeople) * 100) : 0;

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
      withComments,
    };
  }, [registrations]);

  // Filtered registrations
  const displayedRegistrations = useMemo(() => {
    return registrations.filter((r) => {
      if (isAdmin) {
        const dec = getDecrypted(r);
        if (filterMode === "present" && !r.present) return false;
        if (filterMode === "absent" && r.present) return false;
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

  // Public Registration Submit
  const handleConfirmRegistration = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError("");

    const cleanName = nameInput.trim();
    if (cleanName.length < 2) {
      setFormError("يرجى كتابة الاسم الكامل بشكل صحيح لتأكيد الحضور.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Pull fresh state right before creating entry so sequential number is exact
      await syncFromCloud(false);

      const adults = Math.max(1, Math.min(30, parseInt(adultsInput, 10) || 1));
      const children = Math.max(0, Math.min(30, parseInt(childrenInput, 10) || 0));
      const comment = commentInput.trim();
      const id = `sdn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const enc = await encryptPrivateFields(cleanName, comment);

      const ev = {
        op: "add",
        id,
        enc,
        adults,
        children,
        hasComment: Boolean(comment),
        ts: Date.now(),
      };

      setMyLocalReg({ id, name: cleanName, comment });
      await publishEvent(ev);

      setNameInput("");
      setAdultsInput(1);
      setChildrenInput(0);
      setCommentInput("");
      setJustConfirmed(true);
      showToast("تم تأكيد حضورك وحفظه سحابياً بنجاح! 🇸🇩");
    } catch {
      setFormError("حدث خطأ مؤقت، يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin Unlock (accepts sdn2027 in any case: sdn2027 / SDN2027 / Sdn2027)
  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    if (unlocking) return;
    setPassError("");
    setUnlocking(true);
    try {
      const creds = await unlockAdminCrypto(passInput);
      setAdminCreds(creds);
      setIsAdmin(true);
      setShowPassModal(false);
      setPassInput("");
      showToast("مرحباً أيها الأدمن — تم فك التشفير وفتح جميع الصلاحيات ✓");
    } catch {
      setPassError("كلمة السر غير صحيحة، حاول مرة أخرى.");
    } finally {
      setUnlocking(false);
    }
  };

  const handleAdminLock = () => {
    setIsAdmin(false);
    setAdminCreds(null);
    setDecryptedMap({});
    setSearchQuery("");
    setFilterMode("all");
    showToast("تم قفل وضع الأدمن وإخفاء الأسماء 🔒", "info");
  };

  // Admin: Toggle Attendance Check-in ("كوش الحضور")
  const handleTogglePresent = async (reg) => {
    if (!isAdmin || !adminCreds) return;
    const nextPresent = !reg.present;
    const ev = {
      op: "checkin",
      id: reg.id,
      present: nextPresent,
      checkedInAt: nextPresent ? new Date().toISOString() : null,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
  };

  // Admin: Open Edit Modal
  const openEditModal = (reg) => {
    if (!isAdmin) return;
    const dec = getDecrypted(reg);
    setEditingReg(reg);
    setEditName(dec.name || "");
    setEditAdults(reg.adults);
    setEditChildren(reg.children);
    setEditComment(dec.comment || "");
  };

  // Admin: Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!isAdmin || !adminCreds || !editingReg) return;
    const clean = editName.trim();
    if (clean.length < 2) return;

    const enc = await encryptPrivateFields(clean, editComment.trim());
    const ev = {
      op: "edit",
      id: editingReg.id,
      enc,
      adults: Math.max(1, parseInt(editAdults, 10) || 1),
      children: Math.max(0, parseInt(editChildren, 10) || 0),
      hasComment: Boolean(editComment.trim()),
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    setEditingReg(null);
    showToast("تم حفظ التعديلات ومزامنتها ✓");
  };

  // Admin: Delete Entry
  const handleDeleteReg = async (reg) => {
    if (!isAdmin || !adminCreds) return;
    const dec = getDecrypted(reg);
    const ok = window.confirm(
      `هل أنت متأكد من حذف تسجيل رقم #${reg.number} (${dec.name || ""})؟`
    );
    if (!ok) return;
    const ev = {
      op: "delete",
      id: reg.id,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    if (myLocalReg?.id === reg.id) setMyLocalReg(null);
    showToast(`تم حذف التسجيل #${reg.number}`, "info");
  };

  // Admin: Manual Add Attendee
  const handleManualAdd = async (e) => {
    e.preventDefault();
    if (!isAdmin || !adminCreds) return;
    const clean = manualName.trim();
    if (clean.length < 2) return;
    const id = `sdn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const enc = await encryptPrivateFields(clean, manualComment.trim());
    const ev = {
      op: "add",
      id,
      enc,
      adults: Math.max(1, parseInt(manualAdults, 10) || 1),
      children: Math.max(0, parseInt(manualChildren, 10) || 0),
      hasComment: Boolean(manualComment.trim()),
      present: manualPresent,
      checkedInAt: manualPresent ? new Date().toISOString() : null,
      ts: Date.now(),
      at: adminCreds.adminToken,
    };
    await publishEvent(ev);
    setManualName("");
    setManualAdults(1);
    setManualChildren(0);
    setManualComment("");
    setManualPresent(true);
    setShowAddModal(false);
    showToast("تمت إضافة الحضور ومزامنته بنجاح ✓");
  };

  // Admin: Copy Attendance Summary Report for WhatsApp
  const handleCopyReport = async () => {
    const lines = [
      "🇸🇩 *تقرير حضور اليوم السوداني المفتوح - بيزنسون*",
      "📅 السبت 9 يناير 2027 | SALLE BATTANT",
      "━━━━━━━━━━━━━━━━━━",
      `✅ إجمالي المؤكدين: ${stats.totalGroups} تسجيل (${stats.totalPeople} فرد)`,
      `👥 بالغين: ${stats.totalAdults} | 🧒 أطفال: ${stats.totalChildren}`,
      `🟢 الحاضرون فعلياً (كوش): ${stats.presentGroups} تسجيل (${stats.presentPeople} فرد)`,
      `⏳ لم يحضروا بعد: ${stats.absentGroups} تسجيل (${stats.absentPeople} فرد)`,
      `📊 نسبة الحضور: ${stats.presentPercent}%`,
      "━━━━━━━━━━━━━━━━━━",
      "*قائمة المسجلين:*",
      ...registrations.map((r) => {
        const d = getDecrypted(r);
        return `${r.present ? "✅" : "⬜"} #${r.number} - ${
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
      window.open(buildWhatsAppUrl(reportText), "_blank");
    }
  };

  // Admin: Export decrypted JSON Backup
  const handleExportBackup = () => {
    const exportData = registrations.map((r) => {
      const d = getDecrypted(r);
      return {
        number: r.number,
        name: d.name || "",
        adults: r.adults,
        children: r.children,
        comment: d.comment || "",
        present: r.present,
        checkedInAt: r.checkedInAt,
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

  // Pre-filled WhatsApp messages
  const shareInvitationMsg = `🇸🇩 *دعوة عامة — اليوم السوداني المفتوح بمدينة بيزنسون*\n\nيتشرف المكتب التنفيذي للجمعية السودانية بمدينة بيزنسون بدعوة جميع السودانيين والسودانيات بالمدينة لحضور:\n✨ *اليوم السوداني المفتوح* ✨\nيوم يجمعنا كلّنا... أهلاً وأحباباً\n\n📅 *التاريخ:* السبت 9 يناير 2027 (09/01/2027)\n⏰ *الوقت:* من 12 ظهراً حتى 10 مساءً (12:00 - 22:00)\n📍 *المكان:* SALLE BATTANT — 48 rue Battant - Besançon\n\n👇 *لتأكيد حضورك وعدد أفراد عائلتك اضغط هنا:*\n${PUBLIC_PAGE_URL}\n\nحبابكم عشرة 🇸🇩\nأمانة الإعلام بالجمعية السودانية بمدينة بيزنسون`;

  const generalWhatsAppMsg =
    "السلام عليكم أستاذ rahamtall1h، أود التواصل بخصوص تأكيد أو تعديل الحضور لفعالية اليوم السوداني المفتوح بمدينة بيزنسون (09/01/2027).";

  const myModifyWhatsAppMsg = myRegistration
    ? `السلام عليكم أستاذ ${DESIGNER_HANDLE}،\nلقد أكدت حضوري في فعالية *اليوم السوداني المفتوح - بيزنسون*:\n• رقم التسجيل: #${
        myRegistration.number
      }\n• الاسم: ${myRegistration.name}\n• عدد البالغين: ${
        myRegistration.adults
      }\n• عدد الأطفال: ${
        myRegistration.children
      }\n\nأرغب في طلب تعديل / استفسار حول تسجيلي.`
    : generalWhatsAppMsg;

  return (
    <div dir="rtl" className="sdn-root">
      <style>{CSS_STYLES}</style>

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
      {/* HERO & INVITATION HEADER                                         */}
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
                onClick={() => {
                  setPassError("");
                  setShowPassModal(true);
                }}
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

          <p className="sdn-invitation-lead">
            يتشرف المكتب التنفيذي للجمعية السودانية بمدينة بيزنسون بدعوة جميع
            السودانيين والسودانيات بالمدينة لحضور
          </p>

          <h1 className="sdn-main-title">اليوم السوداني المفتوح</h1>

          <p className="sdn-tagline">يوم يجمعنا كلّنا... أهلاً وأحباباً</p>

          {/* Countdown Timer */}
          {!countdown.started ? (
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
          ) : (
            <div className="sdn-live-now-badge">🎉 انطلقت الفعالية — مرحباً بكم!</div>
          )}

          {/* Quick Jump + Direct Share on WhatsApp */}
          <div className="sdn-hero-actions">
            <a href="#register-section" className="sdn-btn sdn-btn-primary">
              ✍️ {myRegistration ? "عرض بطاقة تأكيدك" : "سجّل حضورك الآن"}
            </a>
            <a
              href={buildWhatsAppShareUrl(shareInvitationMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="sdn-btn sdn-btn-whatsapp-outline"
            >
              <WhatsAppIcon size={18} />
              <span>مشاركة الدعوة على واتساب</span>
            </a>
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
        {/* PROGRAM SEGMENTS (فقرات البرنامج)                                */}
        {/* ================================================================ */}
        <section className="sdn-section">
          <div className="sdn-section-head">
            <div className="sdn-section-title-wrap">
              <SudanFlag width={30} height={20} />
              <h2>فقرات البرنامج</h2>
            </div>
            <span className="sdn-section-sub">أجواء سودانية أصيلة طوال اليوم</span>
          </div>

          <div className="sdn-program-grid">
            {PROGRAM_ITEMS.map((item, idx) => (
              <article
                key={idx}
                className="sdn-program-card"
                style={{ borderTopColor: item.accent }}
              >
                <div className="sdn-program-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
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
                  بضغطة بسيطة سجّل اسمك وعدد أفراد عائلتك ليظهر رقمك التسلسلي
                  ويُحفظ مباشرة في السحابة دون فقدان
                </p>
              </div>

              {!myRegistration && (
                <div className="sdn-next-num-box" aria-live="polite">
                  <span className="sdn-next-num-label">رقمك التلقائي القادم</span>
                  <strong className="sdn-next-num-val">#{nextNumber}</strong>
                </div>
              )}
            </div>

            {myRegistration ? (
              /* LOCKED CONFIRMED TICKET VIEW */
              <div className="sdn-ticket">
                <div className="sdn-ticket-top">
                  <div className="sdn-ticket-badge">
                    ✅ تم تأكيد حضورك وحفظه بنجاح {justConfirmed ? "🎉" : ""}
                  </div>
                  <div className="sdn-ticket-num">#{myRegistration.number}</div>
                </div>

                <div className="sdn-ticket-body">
                  <div className="sdn-ticket-row">
                    <span>الاسم المسجل:</span>
                    <strong>{myRegistration.name}</strong>
                  </div>
                  <div className="sdn-ticket-stats">
                    <div className="sdn-ticket-stat">
                      <span>البالغين</span>
                      <strong>{myRegistration.adults}</strong>
                    </div>
                    <div className="sdn-ticket-stat">
                      <span>الأطفال</span>
                      <strong>{myRegistration.children}</strong>
                    </div>
                    <div className="sdn-ticket-stat sdn-ticket-stat-total">
                      <span>إجمالي الأسرة</span>
                      <strong>
                        {(Number(myRegistration.adults) || 0) +
                          (Number(myRegistration.children) || 0)}
                      </strong>
                    </div>
                  </div>
                  {myRegistration.hasComment && (
                    <div className="sdn-ticket-note-sent">
                      🔒 تم إرسال تعليقك الخاص مشفّراً للإدارة بنجاح (يراه الأدمن فقط).
                    </div>
                  )}
                </div>

                <div className="sdn-lock-warning">
                  <div className="sdn-lock-warning-text">
                    🔒 <strong>التسجيل مقفل لحماية البيانات:</strong> بعد تأكيد
                    الاسم وعدد أفراد العائلة لا يمكن التعديل مباشرة إلا عبر
                    التواصل مع الأدمن على واتساب.
                  </div>

                  <a
                    href={buildWhatsAppUrl(myModifyWhatsAppMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sdn-btn sdn-btn-whatsapp sdn-btn-full"
                  >
                    <WhatsAppIcon size={20} />
                    <span>
                      طلب تعديل أو تأكيد عبر واتساب — {DESIGNER_HANDLE} (
                      <span dir="ltr">{WHATSAPP_DISPLAY}</span>)
                    </span>
                  </a>
                </div>
              </div>
            ) : (
              /* REGISTRATION FORM */
              <form onSubmit={handleConfirmRegistration} className="sdn-form">
                <div className="sdn-field">
                  <label htmlFor="sdn-name">الاسم الكامل *</label>
                  <input
                    id="sdn-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="اكتب اسمك الكامل هنا..."
                    required
                    maxLength={80}
                    autoComplete="name"
                    className="sdn-input"
                  />
                </div>

                <div className="sdn-counters-row">
                  <div className="sdn-counter-box">
                    <label>عدد البالغين (بما فيهم أنت)</label>
                    <div className="sdn-stepper">
                      <button
                        type="button"
                        onClick={() => setAdultsInput((v) => Math.max(1, v - 1))}
                        className="sdn-step-btn"
                        aria-label="تقليل عدد البالغين"
                      >
                        −
                      </button>
                      <span className="sdn-step-val">{adultsInput}</span>
                      <button
                        type="button"
                        onClick={() => setAdultsInput((v) => Math.min(30, v + 1))}
                        className="sdn-step-btn"
                        aria-label="زيادة عدد البالغين"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="sdn-counter-box">
                    <label>عدد الأطفال</label>
                    <div className="sdn-stepper">
                      <button
                        type="button"
                        onClick={() => setChildrenInput((v) => Math.max(0, v - 1))}
                        className="sdn-step-btn"
                        aria-label="تقليل عدد الأطفال"
                      >
                        −
                      </button>
                      <span className="sdn-step-val">{childrenInput}</span>
                      <button
                        type="button"
                        onClick={() => setChildrenInput((v) => Math.min(30, v + 1))}
                        className="sdn-step-btn"
                        aria-label="زيادة عدد الأطفال"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="sdn-family-preview">
                  <span>
                    سيتم حجز الرقم التلقائي <strong>#{nextNumber}</strong> لك
                  </span>
                  <span>
                    إجمالي أفراد أسرتك:{" "}
                    <strong>{adultsInput + childrenInput}</strong>{" "}
                    {adultsInput + childrenInput === 1 ? "شخص" : "أفراد"}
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

                {/* Confirm Button + Direct WhatsApp Button Right Beside It */}
                <div className="sdn-submit-row">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sdn-btn sdn-btn-confirm"
                  >
                    <span>
                      {isSubmitting
                        ? "⏳ جاري التأكيد والحفظ..."
                        : `✅ تأكيد الحضور الآن (رقم #${nextNumber})`}
                    </span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(generalWhatsAppMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sdn-btn sdn-btn-whatsapp"
                    title="للتأكيد أو التعديل عبر واتساب الأدمن"
                  >
                    <WhatsAppIcon size={19} />
                    <span>
                      واتساب {DESIGNER_HANDLE} (<span dir="ltr">{WHATSAPP_DISPLAY}</span>)
                    </span>
                  </a>
                </div>

                <p className="sdn-lock-hint">
                  ℹ️ تنبيه: بعد الضغط على <strong>تأكيد الحضور</strong> يتم حفظ
                  وتثبيت اسمك وعدد العائلة فوراً ومزامنتها، ولا يمكن تعديلها إلا
                  عبر زر واتساب المباشر للأدمن.
                </p>
              </form>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* ATTENDEES LIST + TELEGRAM SPOILER + ADMIN CHECK-IN (كوش الحضور) */}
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
                    ? "وضع الأدمن مفتوح: يمكنك رؤية جميع الأسماء والتعليقات وعمل (كوش ✓) للحضور والتعديل والحذف."
                    : "حفاظاً على الخصوصية، الأسماء مشفّرة ومخفية بنمط تلغرام — يرى كل مسجل اسمه ورقمه فقط، وإظهار الأسماء يفتح بكلمة سر الأدمن."}
                </p>
              </div>

              <div className="sdn-list-header-actions">
                {!isAdmin ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPassError("");
                      setShowPassModal(true);
                    }}
                    className="sdn-btn sdn-btn-reveal"
                  >
                    👁️ إظهار الأسماء (للأدمن)
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowAddModal(true)}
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
                      ✅ حضر ({stats.presentGroups})
                    </button>
                    <button
                      type="button"
                      className={`sdn-pill ${filterMode === "absent" ? "active" : ""}`}
                      onClick={() => setFilterMode("absent")}
                    >
                      ⏳ غياب ({stats.absentGroups})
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

                <div className="sdn-progress-wrap">
                  <div className="sdn-progress-labels">
                    <span>
                      تقدّم الحصر الفعلي بالاجتماع (كوش الحضور):{" "}
                      <strong>
                        {stats.presentPeople} من {stats.totalPeople} فرد
                      </strong>
                    </span>
                    <strong>{stats.presentPercent}%</strong>
                  </div>
                  <div className="sdn-progress-track">
                    <div
                      className="sdn-progress-fill"
                      style={{ width: `${stats.presentPercent}%` }}
                    />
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
                  const isMine = myLocalReg?.id === reg.id;
                  const canSeeName = isAdmin || isMine;
                  const dec = getDecrypted(reg);
                  const familyTotal =
                    (Number(reg.adults) || 0) + (Number(reg.children) || 0);

                  return (
                    <div
                      key={reg.id}
                      className={`sdn-row ${isMine ? "sdn-row-mine" : ""} ${
                        reg.present ? "sdn-row-present" : ""
                      }`}
                    >
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleTogglePresent(reg)}
                          className={`sdn-coche-btn ${
                            reg.present ? "checked" : ""
                          }`}
                          title={
                            reg.present
                              ? "تم التحضير (حاضر) — اضغط لإلغاء الكوش"
                              : "اضغط لعمل كوش وتأكيد حضور الشخص في الاجتماع"
                          }
                          aria-label={`كوش حضور رقم ${reg.number}`}
                        >
                          {reg.present ? "✓" : ""}
                        </button>
                      )}

                      <div className="sdn-row-num">#{reg.number}</div>

                      <div className="sdn-row-main">
                        <div className="sdn-row-name-line">
                          {canSeeName ? (
                            <span className="sdn-row-name">
                              {dec.name || "جاري فك التشفير..."}
                              {isMine && (
                                <span className="sdn-mine-badge">أنت</span>
                              )}
                            </span>
                          ) : (
                            <TelegramSpoiler
                              seed={reg.number}
                              onClick={() => {
                                setPassError("");
                                setShowPassModal(true);
                              }}
                            />
                          )}

                          {reg.present && (
                            <span className="sdn-present-chip">حاضر ✓</span>
                          )}
                        </div>

                        <div className="sdn-row-meta">
                          <span>👤 بالغين: {reg.adults}</span>
                          <span>🧒 أطفال: {reg.children}</span>
                          <span className="sdn-meta-total">
                            المجموع: {familyTotal}
                          </span>
                          {isAdmin && reg.checkedInAt && (
                            <span className="sdn-checkin-time">
                              ⏱️ حضر {formatArabicTime(reg.checkedInAt)}
                            </span>
                          )}
                        </div>

                        {isAdmin && dec.comment && dec.comment.trim() && (
                          <div className="sdn-admin-comment">
                            <span>💬 تعليق خاص للأدمن:</span> {dec.comment}
                          </div>
                        )}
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
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* LIVE BOTTOM TOTALS SUMMARY (الإجمالي المباشر في الأسفل)         */}
        {/* ================================================================ */}
        <section className="sdn-section" aria-label="الإجمالي المباشر للحضور">
          <div className="sdn-summary-panel">
            <div className="sdn-summary-head">
              <div className="sdn-summary-title-group">
                <span className="sdn-live-dot" aria-hidden="true" />
                <h2>الإجمالي المباشر للمؤكدين والحضور</h2>
              </div>
              <span className="sdn-sync-badge">{syncState}</span>
            </div>

            <div className="sdn-summary-grid">
              <div className="sdn-stat-card sdn-stat-red">
                <span className="sdn-stat-label">الذين قاموا بالتأكيد</span>
                <strong className="sdn-stat-val">{stats.totalGroups}</strong>
                <span className="sdn-stat-sub">تسجيل مؤكد</span>
              </div>

              <div className="sdn-stat-card sdn-stat-dark">
                <span className="sdn-stat-label">إجمالي البالغين</span>
                <strong className="sdn-stat-val">{stats.totalAdults}</strong>
                <span className="sdn-stat-sub">بالغ</span>
              </div>

              <div className="sdn-stat-card sdn-stat-gold">
                <span className="sdn-stat-label">إجمالي الأطفال</span>
                <strong className="sdn-stat-val">{stats.totalChildren}</strong>
                <span className="sdn-stat-sub">طفل</span>
              </div>

              <div className="sdn-stat-card sdn-stat-green">
                <span className="sdn-stat-label">الإجمالي الكلي للأفراد</span>
                <strong className="sdn-stat-val">{stats.totalPeople}</strong>
                <span className="sdn-stat-sub">فرد بإذن الله</span>
              </div>
            </div>

            <div className="sdn-meeting-tally">
              <div className="sdn-tally-item sdn-tally-present">
                <span>✅ الحضور الفعلي (بالكوش):</span>
                <strong>
                  {stats.presentGroups} تسجيل ({stats.presentPeople} فرد)
                </strong>
              </div>
              <div className="sdn-tally-item sdn-tally-absent">
                <span>⏳ لم يحضروا بعد / غياب:</span>
                <strong>
                  {stats.absentGroups} تسجيل ({stats.absentPeople} فرد)
                </strong>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================ */}
      {/* OFFICIAL CLOSING & DESIGNER SIGNATURE FOOTER                     */}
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

          {/* Designer Signature: rahamtallah + Animated JS Letter R */}
          <div className="sdn-designer-bar">
            <AnimatedRLogo />
            <div className="sdn-designer-info">
              <span className="sdn-designer-label">بصمة المصمم</span>
              <strong className="sdn-designer-name">{DESIGNER_NAME}</strong>
              <a
                href={buildWhatsAppUrl(generalWhatsAppMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="sdn-designer-wa"
              >
                <WhatsAppIcon size={14} />
                <span>{DESIGNER_HANDLE}</span>
                <span dir="ltr">{WHATSAPP_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ================================================================ */}
      {/* MODAL 1: ADMIN PASSWORD PROMPT (sdn2027 case-insensitive)        */}
      {/* ================================================================ */}
      {showPassModal && (
        <div
          className="sdn-modal-backdrop"
          onClick={() => setShowPassModal(false)}
        >
          <div className="sdn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sdn-modal-head">
              <h3>🔐 دخول الأدمن وإظهار الأسماء</h3>
              <button
                type="button"
                onClick={() => setShowPassModal(false)}
                className="sdn-modal-close"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAdminUnlock} className="sdn-modal-body">
              <p className="sdn-modal-desc">
                أدخل كلمة سر الأدمن لفك تشفير وإظهار جميع الأسماء والتعليقات
                وتفعيل كوش الحضور والتعديل والحذف.
              </p>
              <input
                type="password"
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  if (passError) setPassError("");
                }}
                placeholder="أدخل كلمة السر..."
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
                  {unlocking ? "⏳ جاري الفتح..." : "🔓 فتح صلاحيات الأدمن"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassModal(false)}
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
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="sdn-input"
                />
              </div>
              <div className="sdn-counters-row">
                <div className="sdn-field">
                  <label>البالغين</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={editAdults}
                    onChange={(e) => setEditAdults(Number(e.target.value))}
                    className="sdn-input"
                  />
                </div>
                <div className="sdn-field">
                  <label>الأطفال</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={editChildren}
                    onChange={(e) => setEditChildren(Number(e.target.value))}
                    className="sdn-input"
                  />
                </div>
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
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="اسم الحاضر..."
                  required
                  autoFocus
                  className="sdn-input"
                />
              </div>
              <div className="sdn-counters-row">
                <div className="sdn-field">
                  <label>البالغين</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={manualAdults}
                    onChange={(e) => setManualAdults(Number(e.target.value))}
                    className="sdn-input"
                  />
                </div>
                <div className="sdn-field">
                  <label>الأطفال</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={manualChildren}
                    onChange={(e) => setManualChildren(Number(e.target.value))}
                    className="sdn-input"
                  />
                </div>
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
                <span>وضع علامة (كوش ✓) حاضر فوراً في الاجتماع</span>
              </label>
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
                جميع التسجيلات متزامنة لحظياً بين جميع الأجهزة ومحفوظة تلقائياً
                في السحابة والأرشيف الدائم كل 20 دقيقة دون أي فقدان للبيانات.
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
    </div>
  );
}

// ============================================================================
// Embedded Styles (Self-contained, zero external CSS framework needed)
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
  padding: 20px 0 44px;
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

.sdn-invitation-lead {
  max-width: 680px;
  margin: 0 auto 10px;
  font-size: 1.04rem;
  color: #E2E8F0;
  font-weight: 600;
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
.sdn-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}
.sdn-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  filter: brightness(1.04);
}
.sdn-btn:active:not(:disabled) {
  transform: translateY(0);
}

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

.sdn-btn-whatsapp {
  background: linear-gradient(135deg, #16A34A, #128C7E);
  color: #FFFFFF;
  box-shadow: 0 6px 16px rgba(18, 140, 126, 0.28);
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
.sdn-btn-light {
  background: #F4F4F5;
  color: #18181B;
  border: 1px solid #D4D4D8;
}
.sdn-btn-sm {
  padding: 8px 13px;
  font-size: 0.85rem;
  border-radius: 10px;
}
.sdn-btn-full { width: 100%; }

.sdn-main {
  padding-top: 26px;
  padding-bottom: 32px;
}

.sdn-section {
  margin-bottom: 26px;
}

.sdn-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.sdn-section-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sdn-section-title-wrap h2 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 900;
}

.sdn-section-sub {
  font-size: 0.88rem;
  color: var(--muted);
  font-weight: 600;
}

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

.sdn-info-card-wide {
  grid-column: 1 / -1;
}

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

.sdn-info-label {
  font-size: 0.82rem;
  color: var(--muted);
  font-weight: 700;
}

.sdn-info-value {
  font-size: 1.08rem;
  font-weight: 900;
  color: var(--text);
}

.sdn-info-sub {
  font-size: 0.86rem;
  color: var(--muted);
  font-weight: 700;
  text-align: right;
}

.sdn-map-link {
  display: inline-block;
  margin-top: 6px;
  color: var(--green);
  font-weight: 800;
  font-size: 0.88rem;
  text-decoration: none;
}
.sdn-map-link:hover { text-decoration: underline; }

.sdn-program-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.sdn-program-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-top: 4px solid var(--red);
  border-radius: 16px;
  padding: 18px 16px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
  transition: transform 0.16s ease;
}
.sdn-program-card:hover { transform: translateY(-3px); }
.sdn-program-icon { font-size: 1.8rem; margin-bottom: 8px; }
.sdn-program-card h3 { margin: 0 0 6px; font-size: 1.04rem; font-weight: 900; }
.sdn-program-card p { margin: 0; font-size: 0.88rem; color: var(--muted); }

.sdn-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 22px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(17, 19, 21, 0.06);
}

.sdn-register-card {
  border-top: 5px solid var(--green);
}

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

.sdn-next-num-label {
  display: block;
  font-size: 0.76rem;
  color: #FDE68A;
  font-weight: 700;
}

.sdn-next-num-val {
  display: block;
  font-size: 1.75rem;
  font-weight: 900;
  line-height: 1.15;
  color: #FFFFFF;
}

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
  gap: 8px;
}

.sdn-counter-box label {
  font-size: 0.88rem;
  font-weight: 800;
  color: #334155;
  text-align: center;
}

.sdn-stepper { display: flex; align-items: center; gap: 16px; }

.sdn-step-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: #18181B;
  color: #FFFFFF;
  font-size: 1.35rem;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.12s ease, transform 0.12s ease;
}
.sdn-step-btn:hover { background: var(--green); }
.sdn-step-btn:active { transform: scale(0.95); }

.sdn-step-val {
  min-width: 34px;
  text-align: center;
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--text);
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

.sdn-submit-row {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 12px;
}

.sdn-lock-hint {
  margin: 0;
  font-size: 0.84rem;
  color: var(--muted);
  text-align: center;
}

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
  padding: 16px 18px;
  background: #F0FDF4;
  border-top: 1px solid #BBF7D0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sdn-lock-warning-text { font-size: 0.9rem; color: #14532D; }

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

.sdn-list-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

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

.sdn-progress-wrap { display: flex; flex-direction: column; gap: 6px; }
.sdn-progress-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.86rem;
  color: #334155;
}
.sdn-progress-track { height: 10px; background: #E2E8F0; border-radius: 999px; overflow: hidden; }
.sdn-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #007229, #22C55E);
  border-radius: 999px;
  transition: width 0.35s ease;
}

.sdn-attendees-list { display: flex; flex-direction: column; gap: 10px; }

.sdn-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1.5px solid var(--border);
  border-radius: 14px;
  background: #FFFFFF;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.sdn-row-mine { border-color: var(--gold); background: #FFFBEB; }
.sdn-row-present { border-color: #86EFAC; background: #F0FDF4; }

.sdn-coche-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 2px solid #94A3B8;
  background: #FFFFFF;
  color: #FFFFFF;
  font-size: 1.15rem;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.sdn-coche-btn:hover { border-color: var(--green); }
.sdn-coche-btn.checked {
  background: var(--green);
  border-color: var(--green);
  box-shadow: 0 4px 10px rgba(0, 114, 41, 0.3);
}

.sdn-row-num {
  min-width: 44px;
  height: 36px;
  border-radius: 10px;
  background: #111315;
  color: #FDE68A;
  font-weight: 900;
  font-size: 0.94rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sdn-row-main { flex: 1; min-width: 0; }

.sdn-row-name-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.sdn-row-name {
  font-weight: 900;
  font-size: 1.02rem;
  color: var(--text);
  display: inline-flex;
  align-items: center;
  gap: 7px;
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
  font-size: 0.76rem;
  font-weight: 800;
  padding: 1px 9px;
  border-radius: 999px;
}

.sdn-tg-spoiler {
  position: relative;
  display: inline-flex;
  align-items: center;
  border: none;
  padding: 0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  vertical-align: middle;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
}

.sdn-tg-canvas { width: 148px; height: 28px; display: block; }

.sdn-tg-lock-tag {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.74rem;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.85);
  pointer-events: none;
}

.sdn-row-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.84rem;
  color: var(--muted);
  font-weight: 700;
}

.sdn-meta-total { color: var(--text); }
.sdn-checkin-time { color: var(--green); }

.sdn-admin-comment {
  margin-top: 7px;
  background: #FFFBEB;
  border-right: 3px solid var(--gold);
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.86rem;
  color: #713F12;
}
.sdn-admin-comment span { font-weight: 800; }

.sdn-row-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

.sdn-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #E4E4E7;
  background: #FAFAFA;
  cursor: pointer;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sdn-icon-edit:hover { background: #FEF9C3; border-color: #FACC15; }
.sdn-icon-del:hover { background: #FEE2E2; border-color: #F87171; }

.sdn-empty-state { text-align: center; padding: 36px 16px; color: var(--muted); }
.sdn-empty-icon { font-size: 2.4rem; margin-bottom: 8px; }

.sdn-summary-panel {
  background: linear-gradient(145deg, #111315 0%, #1C232D 100%);
  color: #FFFFFF;
  border-radius: 22px;
  padding: 22px;
  border: 2px solid rgba(212, 175, 55, 0.45);
  box-shadow: 0 14px 36px rgba(17, 19, 21, 0.2);
}

.sdn-summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sdn-summary-title-group { display: flex; align-items: center; gap: 10px; }
.sdn-summary-title-group h2 { margin: 0; font-size: 1.22rem; font-weight: 900; }

@keyframes sdnPulseDot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.35); opacity: 0.6; }
}
.sdn-live-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #22C55E;
  box-shadow: 0 0 10px #22C55E;
  animation: sdnPulseDot 1.6s infinite;
}

.sdn-sync-badge {
  font-size: 0.78rem;
  font-weight: 800;
  background: rgba(34, 197, 94, 0.16);
  color: #86EFAC;
  border: 1px solid rgba(34, 197, 94, 0.4);
  padding: 3px 10px;
  border-radius: 999px;
}

.sdn-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}

.sdn-stat-card {
  border-radius: 16px;
  padding: 14px 12px;
  text-align: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.sdn-stat-red { border-top: 4px solid var(--red); }
.sdn-stat-dark { border-top: 4px solid #94A3B8; }
.sdn-stat-gold { border-top: 4px solid var(--gold); }
.sdn-stat-green { border-top: 4px solid #22C55E; background: rgba(0, 114, 41, 0.22); }

.sdn-stat-label { display: block; font-size: 0.8rem; color: #CBD5E1; font-weight: 700; }
.sdn-stat-val { display: block; font-size: 2rem; font-weight: 900; line-height: 1.2; margin: 4px 0; color: #FFFFFF; }
.sdn-stat-sub { font-size: 0.76rem; color: #94A3B8; }

.sdn-meeting-tally {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.sdn-tally-item {
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.9rem;
}

.sdn-tally-present {
  background: rgba(0, 114, 41, 0.25);
  border: 1px solid rgba(74, 222, 128, 0.35);
  color: #DCFCE7;
}
.sdn-tally-absent {
  background: rgba(210, 16, 52, 0.18);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #FEE2E2;
}

.sdn-footer {
  background: #0B0F14;
  color: #FFFFFF;
  padding: 34px 0 36px;
  border-top: 4px solid var(--green);
}

.sdn-closing-box {
  text-align: center;
  padding-bottom: 26px;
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
  margin-top: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.sdn-r-logo-btn {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  border-radius: 50%;
  transition: transform 0.2s ease;
}
.sdn-r-logo-btn:hover { transform: scale(1.06); }

.sdn-designer-info { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
.sdn-designer-label { font-size: 0.78rem; color: #94A3B8; font-weight: 700; }

.sdn-designer-name {
  font-size: 1.3rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  background: linear-gradient(90deg, #FDE68A, #FFFFFF, #4ADE80);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sdn-designer-wa {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #86EFAC;
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
}
.sdn-designer-wa:hover { text-decoration: underline; }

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
  .sdn-program-grid { grid-template-columns: repeat(2, 1fr); }
  .sdn-summary-grid { grid-template-columns: repeat(2, 1fr); }
  .sdn-submit-row { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .sdn-info-grid,
  .sdn-counters-row,
  .sdn-meeting-tally { grid-template-columns: 1fr; }
  .sdn-program-grid { grid-template-columns: 1fr; }
  .sdn-card { padding: 18px 14px; }
  .sdn-row { flex-wrap: wrap; }
  .sdn-search-input { max-width: 100%; }
}

@media print {
  .sdn-top-ribbon,
  .sdn-hero-actions,
  .sdn-admin-pill,
  #register-section,
  .sdn-list-header-actions,
  .sdn-admin-bar,
  .sdn-row-actions,
  .sdn-footer { display: none !important; }
  .sdn-root { background: #FFFFFF; }
  .sdn-card, .sdn-summary-panel {
    box-shadow: none;
    border: 1px solid #999;
    color: #000;
    background: #fff;
  }
}
`;

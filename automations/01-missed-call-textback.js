/**
 * Automation #1: Missed Call Text-Back (WhatsApp + SMS Fallback)
 * Client: Shilanyaas Realtors And Developer (Rajajipuram, Lucknow)
 * Business Phone: +91 95174 32732 | Hours: Mon-Sun 9:00 AM - 8:00 PM
 *
 * Trigger: Exotel / Twilio incoming call status webhook when CallStatus is
 * 'no-answer', 'busy', or 'failed' (e.g. team is on a site inspection in Para/Rajajipuram).
 */

const BUSINESS_CONFIG = {
  name: "Shilanyaas Realtors And Developer",
  address: "C-24, Block C, Rajajipuram, Lucknow 226017",
  phoneDisplay: "+91 95174 32732",
  bookingUrl: "https://shilanyaasrealtors.in/#book-visit",
  responseDelayMs: 20000,
};

function normalizeIndianPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

function buildMissedCallMessage(isAfterHours = false) {
  const greeting = isAfterHours
    ? "Namaste! Thank you for calling Shilanyaas Realtors And Developer, Rajajipuram, Lucknow. Our office hours are 9:00 AM to 8:00 PM (Mon–Sun)."
    : "Namaste! You just called Shilanyaas Realtors And Developer (Rajajipuram, Lucknow). Our team is currently on a site visit or assisting a client and missed your call.";

  return [
    greeting,
    "",
    "How can we assist you today? Reply with a number:",
    "1️⃣ Plot / Land Buying (Para, Rajajipuram & Lucknow)",
    "2️⃣ Turnkey Home Construction & Architecture",
    "3️⃣ Interior Designing & Renovation",
    "4️⃣ Property & Rental Management",
    "",
    `📅 Book a Site Visit directly: ${BUSINESS_CONFIG.bookingUrl}`,
    `📞 Call back: ${BUSINESS_CONFIG.phoneDisplay}`,
  ].join("\n");
}

function isWithinBusinessHours(date = new Date()) {
  // Convert to IST (UTC+05:30)
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
  const ist = new Date(utcMs + 5.5 * 3600000);
  const hour = ist.getHours();
  return hour >= 9 && hour < 20;
}

async function sendWhatsAppMessage(toPhone, body, env) {
  const url = `https://graph.facebook.com/v20.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: toPhone,
      type: "text",
      text: { body },
    }),
  });
  if (!res.ok) {
    throw new Error(`WhatsApp API error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function handleMissedCallWebhook(reqBody, env = process.env, { skipDelay = false } = {}) {
  const status = String(reqBody.CallStatus || reqBody.Status || "").toLowerCase();
  const missedStatuses = new Set(["no-answer", "busy", "failed", "missed", "canceled"]);

  if (!missedStatuses.has(status)) {
    return { handled: false, reason: `Ignored call status: ${status}` };
  }

  const callerPhone = normalizeIndianPhone(reqBody.From || reqBody.CallFrom);
  if (!callerPhone || callerPhone.length < 12) {
    return { handled: false, reason: "Invalid or missing caller number" };
  }

  if (!skipDelay) {
    await new Promise((resolve) => setTimeout(resolve, BUSINESS_CONFIG.responseDelayMs));
  }

  const afterHours = !isWithinBusinessHours();
  const message = buildMissedCallMessage(afterHours);

  if (env.DRY_RUN === "true") {
    return { handled: true, dryRun: true, to: callerPhone, afterHours, message };
  }

  const apiResult = await sendWhatsAppMessage(callerPhone, message, env);
  return { handled: true, to: callerPhone, afterHours, apiResult };
}

module.exports = {
  BUSINESS_CONFIG,
  normalizeIndianPhone,
  buildMissedCallMessage,
  isWithinBusinessHours,
  handleMissedCallWebhook,
};

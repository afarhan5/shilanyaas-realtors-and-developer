const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const websiteDir = path.join(root, "website");
const automationsDir = path.join(root, "automations");

async function run() {
  // 1. Verify core files exist
  const requiredFiles = [
    "website/index.html",
    "website/styles.css",
    "website/app.js",
    "website/robots.txt",
    "website/sitemap.xml",
    "website/images/hero-villa.jpg",
    "website/images/turnkey-construction.jpg",
    "website/images/luxury-interior.jpg",
    "website/images/lucknow-plots.jpg",
    "website/images/shilanyaas-logo.png",
    "automations/01-missed-call-textback.js",
    "automations/02-site-visit-booking-reminders.js",
    "automations/03-buyer-construction-drip.js",
    "automations/04-review-reputation-n8n.json",
    "automations/06-ai-whatsapp-qualifier-prompt.txt",
    "PROPOSAL_AND_BLUEPRINT.md",
  ];

  for (const rel of requiredFiles) {
    const full = path.join(root, rel);
    assert(fs.existsSync(full), `Missing required file: ${rel}`);
    assert(fs.statSync(full).size > 0, `Empty file: ${rel}`);
  }

  // 2. Verify HTML SEO, JSON-LD, local images, and zero unfilled placeholders
  const html = fs.readFileSync(path.join(websiteDir, "index.html"), "utf8");
  assert(html.includes('<meta name="viewport" content="width=device-width, initial-scale=1.0"'), "Missing responsive viewport meta");
  assert(html.includes('<meta name="description"'), "Missing meta description");
  assert(html.includes('<link rel="canonical"'), "Missing canonical link");
  assert(html.includes("Shilanyaas Realtors And Developer"), "Missing client name");
  assert(html.includes("95174 32732"), "Missing client phone");
  assert(html.includes("Rajajipuram, Lucknow"), "Missing client location");

  // Validate JSON-LD parses cleanly
  const ldMatch = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  assert(ldMatch, "Missing JSON-LD structured data");
  const ldJson = JSON.parse(ldMatch[1]);
  assert(Array.isArray(ldJson["@graph"]) && ldJson["@graph"].length >= 2, "JSON-LD @graph incomplete");
  const bizNode = ldJson["@graph"][0];
  assert.strictEqual(bizNode.aggregateRating.ratingValue, "5.0");
  assert.strictEqual(bizNode.aggregateRating.reviewCount, "44");

  // Validate all local image src references resolve to files
  const imgMatches = [...html.matchAll(/src="(\.\/images\/[^"]+)"/g)];
  assert(imgMatches.length >= 4, "Expected at least 4 local image references");
  for (const m of imgMatches) {
    const imgPath = path.join(websiteDir, m[1]);
    assert(fs.existsSync(imgPath), `Broken image reference: ${m[1]}`);
  }

  // Check for accidental placeholder brackets
  const placeholderRegex = /\[INSERT [^\]]+\]|\[CITY\]|\[PHONE\]|\[BUDGET\]|\[ADDRESS[^\]]*\]/i;
  assert(!placeholderRegex.test(html), "Unfilled placeholder found in index.html");
  const proposal = fs.readFileSync(path.join(root, "PROPOSAL_AND_BLUEPRINT.md"), "utf8");
  assert(!placeholderRegex.test(proposal), "Unfilled placeholder found in PROPOSAL_AND_BLUEPRINT.md");

  // 3. Verify CSS responsiveness breakpoints and requested UI adjustments
  const css = fs.readFileSync(path.join(websiteDir, "styles.css"), "utf8");
  assert(css.includes("@media (min-width: 640px)"), "Missing 640px tablet breakpoint");
  assert(css.includes("@media (min-width: 768px)"), "Missing 768px breakpoint");
  assert(css.includes("@media (min-width: 1024px)"), "Missing 1024px desktop breakpoint");
  assert(css.includes(".reviews-carousel-viewport"), "Missing review carousel styles");
  assert(!html.includes("mobile-action-bar"), "Mobile bottom action bar should be removed");
  assert(!html.includes("Digital Foundation"), "Upscale Decode blueprint attribution should remain removed");
  assert(!html.includes('class="top-bar"'), "Top utility bar should be removed");
  assert(html.includes("Rajajipuram, Lucknow · 5.0 ★ Rating"), "Missing clean single-line hero rating badge");
  assert(html.includes("reviews-carousel-stage"), "Missing carousel stage with flanking buttons");
  assert(html.includes('id="office-map"'), "Missing responsive office map container");
  assert(html.includes("./images/shilanyaas-logo.png"), "Missing custom Shilanyaas logo asset");
  assert(html.includes('href="https://www.upscaledecode.com"'), "Missing Upscale Decode footer link");
  assert(html.includes("copyright-line2"), "Missing second-line copyright span");
  assert(html.includes("footer-contact-list"), "Missing iconized footer contact list");
  assert(html.includes("contact-dd-icon"), "Missing iconized Contact Us details");
  assert(!html.includes('aria-expanded="true"'), "All FAQs should start closed");
  assert(html.includes('id="reviews-prev"') && html.includes('id="reviews-next"'), "Missing review carousel buttons");

  // 4. Verify automation modules execute cleanly
  const missedCall = require(path.join(automationsDir, "01-missed-call-textback.js"));
  assert.strictEqual(missedCall.normalizeIndianPhone("095174 32732"), "919517432732");
  const dryResult = await missedCall.handleMissedCallWebhook(
    { CallStatus: "no-answer", From: "9839012345" },
    { DRY_RUN: "true" },
    { skipDelay: true }
  );
  assert.strictEqual(dryResult.handled, true);
  assert.strictEqual(dryResult.to, "919839012345");
  assert(dryResult.message.includes("Shilanyaas Realtors And Developer"));

  const ignoredResult = await missedCall.handleMissedCallWebhook(
    { CallStatus: "completed", From: "9839012345" },
    { DRY_RUN: "true" },
    { skipDelay: true }
  );
  assert.strictEqual(ignoredResult.handled, false);

  const booking = require(path.join(automationsDir, "02-site-visit-booking-reminders.js"));
  const confirmMsg = booking.buildBookingConfirmation({
    name: "Arun",
    service: "Plot / Land Buying",
    visitType: "Guided Site Visit",
    date: "2026-12-20",
    slot: "10:00 AM - 12:00 PM",
  });
  assert(confirmMsg.includes("Rajajipuram, Lucknow"));
  assert.strictEqual(booking.createReminderSchedule({ name: "Arun", visitType: "Site Visit", date: "2026-12-20", slot: "10:00 AM" }).length, 2);

  const drip = require(path.join(automationsDir, "03-buyer-construction-drip.js"));
  const sequence = drip.getDripScheduleForLead({ name: "Anuj", service: "Turnkey Home Construction" });
  assert.strictEqual(sequence.length, 6);
  assert(sequence[1].message.includes("काग़ज़"));

  const n8nJson = JSON.parse(fs.readFileSync(path.join(automationsDir, "04-review-reputation-n8n.json"), "utf8"));
  assert(Array.isArray(n8nJson.nodes) && n8nJson.nodes.length === 4, "Expected 4 nodes in n8n workflow");

  console.log("ALL VERIFICATION CHECKS PASSED (Website SEO, Responsive CSS, Images, Proposal & 4 Automation Modules).");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});

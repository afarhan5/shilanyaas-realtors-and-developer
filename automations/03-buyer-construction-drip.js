/**
 * Automation #3: Long-Cycle Plot & Home-Construction Lead Drip Sequence
 * Client: Shilanyaas Realtors And Developer (Rajajipuram, Lucknow)
 *
 * Real estate & turnkey home building involves a 15-60 day trust & budget cycle.
 * This 6-touch WhatsApp nurture educates prospects on paperwork verification,
 * cost transparency, and client stories so warm inquiries never go cold.
 */

const DRIP_SEQUENCE = [
  {
    dayOffset: 0,
    tag: "instant_intro",
    buildMessage: ({ name, service }) =>
      `Namaste ${name}! Thank you for contacting Shilanyaas Realtors And Developer regarding ${service}. At Shilanyaas (5.0★ on Google, 44 reviews), we share 100% upfront costs and verified legal paperwork before you commit. Would you like us to send our Rajajipuram/Para checklist?`,
  },
  {
    dayOffset: 2,
    tag: "paperwork_trust",
    buildMessage: ({ name }) =>
      `Hi ${name}, quick tip before buying any plot in Lucknow: always verify registry chain, mutation (khatauni/dakhil-kharij), and road access. Our clients trust us specifically for thorough paperwork clarity ("काग़ज़ की अच्छी जानकारी"). Happy to review any requirement at +91 95174 32732.`,
  },
  {
    dayOffset: 5,
    tag: "case_proof",
    buildMessage: ({ name }) =>
      `Hello ${name}, did you know many of our Lucknow clients buy multiple properties with us—or go from buying a plot to building their complete home and interiors under one roof? Let us know if you'd like to tour an active site this week (Mon–Sun, 9 AM–8 PM).`,
  },
  {
    dayOffset: 10,
    tag: "cost_transparency",
    buildMessage: ({ name }) =>
      `Hi ${name}, planning a home build or renovation? You can check an instant ballpark estimate on our website (https://shilanyaasrealtors.in/#estimator) and request an itemized BOQ with zero hidden escalations.`,
  },
  {
    dayOffset: 18,
    tag: "financing_and_visit",
    buildMessage: ({ name }) =>
      `Namaste ${name}, if project financing, legal valuation, or weekend family site visits are holding up your decision, our office at C-24, Block C, Rajajipuram is open this Sunday 9 AM–8 PM. Reply VISIT to reserve a slot.`,
  },
  {
    dayOffset: 30,
    tag: "polite_checkin",
    buildMessage: ({ name }) =>
      `Hi ${name}, checking in from Shilanyaas Realtors And Developer! Are you still exploring plots, construction, or property management in Lucknow this quarter? Reply YES to get latest availability or STOP to pause updates.`,
  },
];

function getDripScheduleForLead(lead) {
  const safeLead = {
    name: lead.name || "there",
    service: lead.service || "Plots & Home Construction",
  };
  return DRIP_SEQUENCE.map((step) => ({
    dayOffset: step.dayOffset,
    tag: step.tag,
    message: step.buildMessage(safeLead),
  }));
}

module.exports = {
  DRIP_SEQUENCE,
  getDripScheduleForLead,
};

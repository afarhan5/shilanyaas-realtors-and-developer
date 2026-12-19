/**
 * Automation #2: Site-Visit & Consultation Booking + Automated Reminders
 * Client: Shilanyaas Realtors And Developer (Rajajipuram, Lucknow)
 *
 * Handles:
 *  - Instant WhatsApp confirmation when a prospect submits a site visit
 *  - 24-hour and 2-hour pre-visit reminders with exact Rajajipuram Office / Site pin
 */

const OFFICE_INFO = {
  name: "Shilanyaas Realtors And Developer",
  address: "C-24, Block C, Rajajipuram, Lucknow, Uttar Pradesh 226017",
  mapsPin: "https://maps.google.com/maps?cid=15873738811678070483",
  phone: "+91 95174 32732",
};

function buildBookingConfirmation({ name, service, visitType, date, slot }) {
  return [
    `Namaste ${name}! Your ${visitType} with ${OFFICE_INFO.name} is confirmed.`,
    "",
    `📋 Service: ${service}`,
    `📅 Date: ${date}`,
    `⏰ Time Slot: ${slot}`,
    `📍 Office Address: ${OFFICE_INFO.address}`,
    `🗺️ Google Maps: ${OFFICE_INFO.mapsPin}`,
    "",
    `Need to reschedule? Call or reply on ${OFFICE_INFO.phone} (Open Mon–Sun, 9 AM–8 PM).`,
  ].join("\n");
}

function buildReminderMessage({ name, visitType, date, slot }, hoursBefore) {
  if (hoursBefore === 24) {
    return [
      `Reminder: Namaste ${name}, your ${visitType} with ${OFFICE_INFO.name} is scheduled for tomorrow (${date}) at ${slot}.`,
      `📍 Location: ${OFFICE_INFO.address}`,
      `🗺️ Directions: ${OFFICE_INFO.mapsPin}`,
      `Reply CONFIRM or call ${OFFICE_INFO.phone} if you need any assistance.`,
    ].join("\n");
  }

  return [
    `See you soon, ${name}! Your ${visitType} with ${OFFICE_INFO.name} starts in ~2 hours (${slot}).`,
    `Our specialist will meet you as scheduled. Call ${OFFICE_INFO.phone} when you arrive nearby.`,
  ].join("\n");
}

function createReminderSchedule(booking) {
  return [
    { channel: "whatsapp", offsetHours: -24, message: buildReminderMessage(booking, 24) },
    { channel: "whatsapp", offsetHours: -2, message: buildReminderMessage(booking, 2) },
  ];
}

module.exports = {
  OFFICE_INFO,
  buildBookingConfirmation,
  buildReminderMessage,
  createReminderSchedule,
};

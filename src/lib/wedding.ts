/**
 * All wedding content lives here — edit names, dates, venue and programme in one place.
 * Copy is preserved verbatim from the original invitation.
 */

export const SITE_URL = "https://joshy-annie-democard.netlify.app";

export const couple = {
  partnerOne: "Joshya",
  partnerTwo: "Annie",
  signature: "Joshya and Annie",
} as const;

export const parents = {
  joshya: { relation: "Son of", names: "KK Thomas & Soja" },
  annie: { relation: "Daughter of", names: "Ajikumar & Beena" },
} as const;

/** 20 January 2027, 11:30 AM IST */
export const WEDDING_ISO = "2027-01-20T11:30:00+05:30";

export const date = {
  month: "January",
  day: "20",
  weekday: "Wednesday",
  year: "2027",
  long: "20 January 2027",
  full: "Wednesday, 20 January 2027",
  time: "11:30 AM",
} as const;

export const venue = {
  name: "Eden Convention Centre",
  area: "Valakom · Muvattupuzha",
  region: "Kerala",
  mapsUrl: "https://maps.app.goo.gl/7zWmtHq7pBd4NkHW9",
} as const;

export const welcomeText =
  "Together with their families, Joshya and Annie request the honour of your presence at the celebration of their marriage at Eden Convention Centre, in Valakom, Muvattupuzha, Kerala.";

export const story = [
  "Some of the best love stories begin unexpectedly, and ours was no different.",
  "What started as a chance encounter soon became endless conversations, spontaneous adventures, and countless memories together.",
  "Somewhere along the way, we found our favorite place: by each other’s side.",
  "And now, we’re ready for our greatest adventure yet — a lifetime together.",
] as const;

export type ProgrammeItem = { time: string; name: string; icon: "arch" | "dinner" };

/** Programme — add or edit items here (12-hour times). */
export const programme: ProgrammeItem[] = [
  { time: "11:30 AM", name: "Wedding Ceremony", icon: "arch" },
  { time: "After the ceremony", name: "Wedding Lunch", icon: "dinner" },
];

export type TravelItem = { mode: "air" | "train" | "car"; title: string; place: string; details: string };

/** Getting There — distances and times are approximate; adjust as needed. */
export const travel: TravelItem[] = [
  {
    mode: "air",
    title: "By Air",
    place: "Cochin Airport",
    details: "Cochin International Airport (COK) is about 45 km away — roughly 1 hour 15 minutes by taxi.",
  },
  {
    mode: "train",
    title: "By Train",
    place: "Aluva · Ernakulam",
    details: "Aluva or Ernakulam Junction stations are both about 45 km away — around 1 hour 15 minutes by taxi or bus.",
  },
  {
    mode: "car",
    title: "By Car",
    place: "Valakom",
    details: "Eden Convention Centre is in Valakom, just outside Muvattupuzha town. Tap below for directions.",
  },
];

/** Where to Stay — hidden until hotel details are confirmed. Set `show` to true once filled in. */
export const stay = {
  show: false,
  hotels: [
    { name: "Hotel name", details: "Address, distance from the venue, and booking phone number." },
    { name: "Hotel name", details: "Address, distance from the venue, and booking phone number." },
  ],
};

export const googleCalendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding%20of%20Joshya%20%26%20Annie&dates=20270120T060000Z%2F20270120T100000Z&details=Wedding%20ceremony%20at%2011%3A30%20AM%2C%20followed%20by%20lunch.%20Map%3A%20https%3A%2F%2Fmaps.app.goo.gl%2F7zWmtHq7pBd4NkHW9&location=Eden%20Convention%20Centre%2C%20Valakom%2C%20Muvattupuzha%2C%20Kerala";

export function buildIcs(): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Joshya and Annie Wedding//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:joshya-annie-20270120@wedding",
    "DTSTAMP:20261124T000000Z",
    "DTSTART:20270120T060000Z",
    "DTEND:20270120T100000Z",
    "SUMMARY:Wedding of Joshya & Annie",
    "LOCATION:Eden Convention Centre\\, Valakom\\, Muvattupuzha\\, Kerala",
    `DESCRIPTION:Wedding ceremony at 11:30 AM\\, followed by lunch. Map: ${venue.mapsUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Joshya & Annie's wedding is tomorrow",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Sections listed in the desktop side navigation. */
export const navSections = [
  { id: "top", label: "Welcome" },
  { id: "countdown", label: "Countdown" },
  { id: "story", label: "Our Story" },
  { id: "celebration", label: "Celebration" },
  { id: "the-day", label: "The Day" },
  { id: "travel", label: "Travel" },
  { id: "dress-code", label: "Dress Code" },
  { id: "note", label: "A Little Note" },
  { id: "with-love", label: "With Love" },
] as const;

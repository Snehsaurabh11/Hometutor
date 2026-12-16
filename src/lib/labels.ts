import { site } from "./site";

// Shown when the database refuses a repeated request, or a 4th open one from the same number (0012).
export const ALREADY_SUBMITTED = `Your request is already submitted, and we'll call you soon. To change or add something, call or WhatsApp us on ${site.phoneDisplay}.`;

export const requestStatus = {
  new: { label: "New", tone: "amber" },
  contacted: { label: "Contacted", tone: "violet" },
  tutor_assigned: { label: "Tutor assigned", tone: "violet" },
  demo_scheduled: { label: "Demo scheduled", tone: "violet" },
  confirmed: { label: "Confirmed", tone: "green" },
  closed: { label: "Closed", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "red" },
} as const;

export const tutorStatus = {
  pending: { label: "Awaiting verification", tone: "amber" },
  verified: { label: "Verified", tone: "green" },
  blocked: { label: "Blocked", tone: "red" },
  cancelled: { label: "Registration cancelled", tone: "grey" },
} as const;

export const ticketKind = { replacement: "Replacement request", complaint: "Complaint", other: "Other" } as const;

export const tuitionStatus = {
  active: { label: "Active", tone: "green" },
  paused: { label: "Paused", tone: "amber" },
  ended: { label: "Ended", tone: "grey" },
} as const;

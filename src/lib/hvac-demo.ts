export type Scenario = {
  id: string; title: string; description: string; postcode: string;
  contact: string; message: string; safety?: boolean; crmFailure?: boolean;
  conflict?: boolean; duplicate?: boolean; stop?: boolean;
};

export const scenarios: Scenario[] = [
  { id: "standard", title: "Routine inquiry", description: "An in-area maintenance request.", postcode: "75001", contact: "alex@example.com", message: "I'd like to arrange an AC maintenance visit." },
  { id: "outside", title: "Outside service area", description: "A request the team needs to route elsewhere.", postcode: "99999", contact: "alex@example.com", message: "Can you service my air conditioner?" },
  { id: "missing", title: "Missing details", description: "No usable contact or postcode.", postcode: "", contact: "", message: "Please arrange a service." },
  { id: "safety", title: "Safety concern", description: "A concern requiring staff attention.", postcode: "75001", contact: "alex@example.com", message: "There is a burning smell near the unit. I need someone to review this.", safety: true },
  { id: "duplicate", title: "Webhook retry", description: "The same request arrives twice.", postcode: "75001", contact: "alex@example.com", message: "I'd like an AC maintenance visit.", duplicate: true },
  { id: "failure", title: "CRM unavailable", description: "A failed integration and bounded recovery.", postcode: "75001", contact: "alex@example.com", message: "I'd like an AC maintenance visit.", crmFailure: true },
  { id: "stop", title: "Reply or opt-out", description: "A customer response stops follow-ups.", postcode: "75001", contact: "alex@example.com", message: "I'd like an AC maintenance visit.", stop: true },
  { id: "conflict", title: "Calendar conflict", description: "A suggested slot becomes unavailable.", postcode: "75001", contact: "alex@example.com", message: "I'd like the first available maintenance slot.", conflict: true },
];

export type DemoState = {
  scenario: Scenario; status: string; leadCount: number; notificationCount: number;
  draft: string; approved: boolean; bookingId: string | null; followUp: string;
  stopped: boolean; processed: boolean; retries: number; logs: string[];
};
export type Action =
  | { type: "reset"; scenario: Scenario }
  | { type: "edit"; text: string }
  | { type: "run" | "approve" | "book" | "advance" | "reply" | "optout" | "retry" };

export function initialState(scenario = scenarios[0]): DemoState {
  return { scenario, status: "Ready to run", leadCount: 0, notificationCount: 0, draft: "", approved: false, bookingId: null, followUp: "Not scheduled", stopped: false, processed: false, retries: 0, logs: [] };
}
function log(state: DemoState, ...events: string[]) {
  return { ...state, logs: [...state.logs, ...events] };
}
function createLead(state: DemoState): DemoState {
  return log({ ...state, leadCount: 1, notificationCount: 1, status: "Awaiting staff approval", followUp: "Waiting for approved reply", draft: "Hi Alex, thanks for your maintenance inquiry. Your postcode is in our demo service area. Our team can review your preferred visit time. No appointment is confirmed yet. — Example Air (fictional business)" }, "SIMULATED CRM: one lead created for DEMO-001.", "Rules: postcode matches configured demo area (75001 / 75002).", "Template reply prepared for staff review. No AI API called.", "SIMULATED staff notification queued. No email sent.");
}
export function demoReducer(state: DemoState, action: Action): DemoState {
  if (action.type === "reset") return initialState(action.scenario);
  if (action.type === "edit") return { ...state, draft: action.text, approved: false };
  if (action.type === "run") {
    if (state.processed) return log(state, "Duplicate request DEMO-001 ignored. Existing record preserved.");
    const next = log({ ...state, processed: true }, "Synthetic inquiry DEMO-001 received. No network request made.");
    if (!state.scenario.contact || !state.scenario.postcode) return log({ ...next, status: "Needs missing details" }, "Validation failed: contact and postcode required. No lead or notification created.");
    if (state.scenario.safety) return log({ ...next, status: "Urgent staff review", leadCount: 1, notificationCount: 1, stopped: true, followUp: "Paused for staff" }, "Safety concern flagged by scenario: simulated staff escalation. No diagnosis, automated reply or booking.");
    if (!["75001", "75002"].includes(state.scenario.postcode)) return log({ ...next, status: "Outside service area — staff review", leadCount: 1, notificationCount: 1, stopped: true, followUp: "Paused for staff", draft: "Hi Alex, this postcode is outside our configured demo service area. A staff member needs to review your request before we can suggest a next step." }, "Out-of-area exception retained in simulated CRM; staff review queued. No reply sent.");
    if (state.scenario.crmFailure) return log({ ...next, status: "CRM retry pending" }, "SIMULATED CRM failure. No lead, notification or booking success claimed. Staff fallback shown.");
    const result = createLead(next);
    return state.scenario.duplicate ? log(result, "Second delivery of DEMO-001 ignored: one lead and one staff notification remain.") : result;
  }
  if (action.type === "retry" && state.status === "CRM retry pending") {
    if (state.retries >= 2) return state;
    const next = { ...state, retries: state.retries + 1 };
    return next.retries === 1 ? log(next, "Retry 1/2 failed (simulated). Staff fallback remains visible.") : log(createLead(next), "Retry 2/2 recovered (simulated). Request ID prevents duplicate creation.");
  }
  if (action.type === "approve" && state.draft.trim() && !state.stopped && state.status === "Awaiting staff approval") return log({ ...state, approved: true, status: "Reply approved — simulated", followUp: "Due after 1 simulated day" }, "Staff approved the current reply. SIMULATED delivery only; no message sent.");
  if (action.type === "book" && state.approved && !state.stopped && !state.bookingId) {
    if (state.scenario.conflict) return log({ ...state, status: "Slot conflict — staff review", followUp: "Paused for calendar review", stopped: true }, "SIMULATED availability recheck failed: requested slot taken. No booking or event ID created.");
    return log({ ...state, bookingId: "SIM-EVENT-001", status: "Appointment confirmed — simulated", followUp: "Cancelled: appointment booked", stopped: true }, "SIMULATED availability recheck passed; event SIM-EVENT-001 created in local state only.");
  }
  if (action.type === "advance" && state.approved && !state.stopped && state.followUp === "Due after 1 simulated day") return log({ ...state, followUp: "Draft ready for staff review" }, "Clock advanced by one simulated day. Follow-up draft prepared; no automatic delivery.");
  if ((action.type === "reply" || action.type === "optout") && state.leadCount && !state.stopped) return log({ ...state, stopped: true, status: action.type === "reply" ? "Customer replied — staff review" : "Opted out", followUp: action.type === "reply" ? "Cancelled: customer replied" : "Cancelled: opted out" }, action.type === "reply" ? "Synthetic customer reply received. Pending follow-up cancelled." : "Synthetic opt-out received. Pending follow-up cancelled; further actions blocked.");
  return state;
}

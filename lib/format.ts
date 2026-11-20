export function formatMoney(amountMinor: number, currency: string, locale = "en"): string {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  return fmt.format(amountMinor / 10 ** digits);
}

export const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Pending payment",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  picked_up: "Picked up",
  active: "Active",
  return_initiated: "Return started",
  returned: "Returned",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
  // sealed-custody states
  assigned_kit: "Assembling",
  staged: "Staged",
  dispensed: "Dispensed",
  returned_sealed: "Sealed return",
  qc: "In QC",
};

/** The steps this app can ask the backend to take a booking through. */
export type JobStep = "dispatched" | "picked_up" | "active" | "return_initiated" | "returned" | "completed";

/**
 * What the job screen offers next. The backend's state machine is the authority
 * (`lib/reservationStateMachine` there) — this only decides which buttons to
 * draw, and the backend refuses anything else.
 */
const NEXT: Record<string, JobStep[]> = {
  confirmed: ["dispatched", "active"],
  dispatched: ["picked_up", "active"],
  picked_up: ["active"],
  active: ["return_initiated"],
  return_initiated: ["returned"],
  returned: ["completed"],
};

/**
 * Closing a booking pays everyone on it and frees the deposit, so `completed` is
 * a back-office step: someone who is paid by the booking never sees that button.
 */
export function nextSteps(status: string, backOffice: boolean): JobStep[] {
  return (NEXT[status] ?? []).filter((step) => backOffice || step !== "completed");
}

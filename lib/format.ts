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
  // v2 sealed-custody states
  assigned_kit: "Assembling",
  staged: "Staged",
  dispensed: "Dispensed",
  returned_sealed: "Sealed return",
  qc: "In QC",
};

/** Allowed next states (mirrors backend lib/reservationStateMachine for the agent UI). */
export const NEXT_STATES: Record<string, string[]> = {
  confirmed: ["dispatched", "active"],
  dispatched: ["picked_up", "active"],
  picked_up: ["active"],
  active: ["return_initiated"],
  return_initiated: ["returned"],
  returned: ["completed"],
};

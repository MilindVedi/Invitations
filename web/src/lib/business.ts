/**
 * Who runs WelcomeMe and how to reach them — shown on /contact and in the
 * fallback when a policy cannot be loaded. The policies themselves come from
 * the API; these few facts are here so the contact details never depend on it.
 */
export const BUSINESS = {
  brand: "WelcomeMe",
  operator: "Milind Vedi",
  email: "milindvedi@gmail.com",
  phone: "+91 9555093302",
  /** For tel: links — no spaces. */
  phoneHref: "tel:+919555093302",
  address: ["Angad Niwas, House No 125, Sector 118", "near TDI Park Street Mall", "S.A.S. Nagar, Mohali, Punjab 160055"],
} as const;

/** "40 minutes", "1 hour", "2 hours" — the free preview window in words. */
export function trialLength(minutes: number): string {
  if (minutes < 60 || minutes % 60 !== 0) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = minutes / 60;
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

/**
 * Event times are entered and shown in India time (as guests see them),
 * whatever the owner's device is set to.
 */
const IST = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** ISO with offset → { date: "2027-01-25", time: "18:30" } in India time; empty strings when unset or invalid. */
export function splitIst(iso: string | undefined): { date: string; time: string } {
  if (!iso) return { date: "", time: "" };
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return { date: "", time: "" };
  const part = (type: string) => IST.formatToParts(at).find((p) => p.type === type)?.value ?? "";
  const hour = part("hour") === "24" ? "00" : part("hour");
  return { date: `${part("year")}-${part("month")}-${part("day")}`, time: `${hour}:${part("minute")}` };
}

/** { date, time } in India time → ISO with +05:30; undefined until both are filled in. */
export function joinIst(date: string, time: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return undefined;
  return `${date}T${time}:00+05:30`;
}

export function isValidIso(iso: string | undefined): iso is string {
  return Boolean(iso) && !Number.isNaN(Date.parse(iso as string));
}

/** Today in India, YYYY-MM-DD — the earliest date the pickers offer. */
export function todayIst(): string {
  return splitIst(new Date().toISOString()).date;
}

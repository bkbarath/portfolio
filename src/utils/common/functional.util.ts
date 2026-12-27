// function to get the date as dd-mm-yyyy
export const formatDateAsDDMMYYYY = (date: Date): string => {
  return date
    ? date.toISOString().split("T")[0]?.split("-").reverse().join("-")
    : "";
};

/** "Nov 2025", or "Present" when the date is missing (an ongoing role). */
export const formatMonthYearOrPresent = (date?: Date): string =>
  date
    ? date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Present";

/** Whole-month duration, e.g. "1 yr 4 mos". `to` defaults to today. */
export const getDuration = (from: Date, to: Date = new Date()): string => {
  // Count both the first and the last month, like a resume does.
  const months =
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth()) +
    1;
  const years = Math.floor(months / 12);
  const rest = months % 12;

  const parts = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (rest > 0) parts.push(`${rest} mo${rest > 1 ? "s" : ""}`);
  return parts.join(" ") || "1 mo";
};

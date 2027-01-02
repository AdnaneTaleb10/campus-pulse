/** SQLite's CURRENT_TIMESTAMP is UTC but carries no zone marker. */
export function formatDbDate(value: string) {
  const iso = value.includes(" ") ? `${value.replace(" ", "T")}Z` : value;

  return new Date(iso).toLocaleDateString();
}

/** Event dates are local and may lack a time ("2027-01-15"). */
function parseEventDate(value: string) {
  return new Date(value.includes("T") ? value : `${value}T00:00`);
}

export function formatEventDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) {
  return parseEventDate(value).toLocaleDateString("en-US", options);
}

/** Empty when the event has no time. */
export function formatEventTime(value: string) {
  return value.includes("T")
    ? parseEventDate(value).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
}

/** True for events still ahead or under way. */
export function isCurrentEvent(event: { status: string; event_date: string }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    event.status === "ongoing" ||
    (event.status === "upcoming" && parseEventDate(event.event_date) >= today)
  );
}

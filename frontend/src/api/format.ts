/** SQLite's CURRENT_TIMESTAMP is UTC but carries no zone marker. */
export function formatDbDate(value: string) {
  const iso = value.includes(" ") ? `${value.replace(" ", "T")}Z` : value;

  return new Date(iso).toLocaleDateString();
}

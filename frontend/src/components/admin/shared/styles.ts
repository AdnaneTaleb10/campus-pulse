// The public site's buttons, fields and cards, for the admin pages.

const button =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonPrimary = `${button} bg-primary text-white hover:bg-indigo-600 focus-visible:outline-primary`;
export const buttonSecondary = `${button} border border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 focus-visible:outline-primary`;
export const buttonDanger = `${button} bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600`;
/** For dark backgrounds, like the public site's main button. */
export const buttonAccent = `${button} bg-accent text-dark hover:bg-amber-400 focus-visible:outline-white`;

export const iconButton =
  "rounded-lg p-2.5 text-slate-500 transition hover:bg-indigo-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary";
export const iconButtonDanger =
  "rounded-lg p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600";

export const input =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-indigo-50 read-only:bg-slate-50 read-only:text-slate-500";
export const fieldLabel = "block text-sm font-medium text-slate-700";
export const formError = "rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700";

export const card = "rounded-xl border border-slate-200 bg-white";
export const sectionTitle = "font-display text-xl font-bold text-dark";
export const textLink = "font-semibold text-primary hover:underline";

export const tableHead =
  "border-b border-slate-200 bg-indigo-50/60 text-sm text-slate-600";
export const tableRow = "transition hover:bg-indigo-50/40";
export const cell = "px-3 py-4 first:pl-5 last:pr-5";
export const headCell = `${cell} font-semibold`;

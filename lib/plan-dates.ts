// Plan dates, the same on the site, in My training and in the admin. Dates are YYYY-MM-DD.
export const addDays = (date: string, n: number) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const nextDay = (date: string) => addDays(date, 1);
/** Last day of a plan of n months: one starting on the 5th ends on the 4th. */
export const addMonths = (date: string, n: number) => { const d = new Date(`${date}T12:00:00Z`); const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last) - 1); return d.toISOString().slice(0, 10); };

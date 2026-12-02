import slugifyLib from "slugify"

export const fmtNumber = (n?: number | null) => (n == null ? "—" : new Intl.NumberFormat("fr-FR").format(n))

export const fmtMoney = (n?: number | null, currency = "USD") =>
  n == null ? "—" : new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(n)

export const fmtDate = (d?: Date | string | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  d ? new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Lubumbashi", ...opts }).format(new Date(d)) : "—"

export const fmtSize = (bytes?: number | null) => {
  if (!bytes) return "—"
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`
}

export const toSlug = (s: string) => slugifyLib(s, { lower: true, strict: true, locale: "fr" }).slice(0, 80) || "element"

export const fileExt = (name: string) => (name.split(".").pop() || "").toUpperCase()

/** Date pour <input type="date"> */
export const toDateInput = (d?: Date | null) => (d ? new Date(d).toISOString().slice(0, 10) : "")

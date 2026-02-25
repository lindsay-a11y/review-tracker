export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function getCurrentYearMonth() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function formatYearMonth(yearMonth) {
  const [year, month] = yearMonth.split('-')
  return `${MONTHS[parseInt(month) - 1]} ${year}`
}

export function getCurrentYear() {
  return new Date().getFullYear()
}

export function getYearsFromEntries(entries) {
  const years = new Set(entries.map((e) => e.yearMonth.split('-')[0]))
  return [...years].sort().reverse()
}

export function entriesForPersonYear(entries, personId, year) {
  return entries
    .filter((e) => e.personId === personId && e.yearMonth.startsWith(year))
    .sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
}

export function hasEntryForMonth(entries, personId, yearMonth) {
  return entries.some((e) => e.personId === personId && e.yearMonth === yearMonth)
}

export function entryCountForPersonYear(entries, personId, year) {
  return entries.filter(
    (e) => e.personId === personId && e.yearMonth.startsWith(year)
  ).length
}

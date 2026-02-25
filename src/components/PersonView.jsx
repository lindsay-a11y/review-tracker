import { useState } from 'react'
import useStore from '../store/useStore'
import {
  formatYearMonth,
  getCurrentYearMonth,
  getCurrentYear,
  entriesForPersonYear,
  getYearsFromEntries,
} from '../utils/helpers'

const PROMPT_LABELS = {
  achievements: 'Achievements & Wins',
  improvements: 'Improvements & Growth',
  consultingMoments: 'Consulting & Client Moments',
  challengesAndAdaptability: 'Challenges & Adaptability',
  initiativeAndProactiveness: 'Initiative & Proactiveness',
  communicationHighlights: 'Communication Highlights',
}

export default function PersonView({ personId, navigate }) {
  const { directReports, monthlyEntries } = useStore()
  const person = directReports.find((p) => p.id === personId)
  const [expandedEntry, setExpandedEntry] = useState(null)
  const currentYM = getCurrentYearMonth()
  const currentYear = String(getCurrentYear())

  const personEntries = monthlyEntries.filter((e) => e.personId === personId)
  const allYears = getYearsFromEntries(personEntries)
  const defaultYear = allYears.includes(currentYear) ? currentYear : (allYears[0] || currentYear)
  const [selectedYear, setSelectedYear] = useState(defaultYear)

  const entries = entriesForPersonYear(monthlyEntries, personId, selectedYear).reverse()

  if (!person) return null

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('dashboard')}
              className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
            >
              ← Back
            </button>
            <div>
              <div className="font-medium text-slate-800">{person.name}</div>
              {person.role && <div className="text-xs text-slate-400">{person.role}</div>}
            </div>
          </div>
          <button
            onClick={() => navigate('checkin', { personId, yearMonth: currentYM })}
            className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            Log {formatYearMonth(currentYM)}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Year selector + Generate review */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1">
            {allYears.length > 0 ? (
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="text-sm border border-slate-200 rounded-xl px-3 py-2 text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {allYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-sm text-slate-400">No entries yet</span>
            )}
          </div>
          <button
            onClick={() => navigate('review', { personId })}
            disabled={personEntries.length === 0}
            className="text-sm bg-slate-800 text-white px-4 py-2 rounded-xl font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Generate review →
          </button>
        </div>

        {/* Entry timeline */}
        {entries.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            <div className="text-3xl mb-3">📭</div>
            No entries for {selectedYear} yet.
            <div className="mt-3">
              <button
                onClick={() => navigate('checkin', { personId, yearMonth: currentYM })}
                className="text-indigo-600 hover:text-indigo-700 underline text-sm"
              >
                Log this month
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const isExpanded = expandedEntry === entry.id
              const hasContent =
                Object.values(entry.prompts || {}).some((v) => v?.trim()) ||
                entry.freeformNotes?.trim()
              return (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedEntry(isExpanded ? null : entry.id)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="font-medium text-slate-700">
                      {formatYearMonth(entry.yearMonth)}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {hasContent ? 'Has notes' : 'Empty'}
                      </span>
                      <span
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate('checkin', { personId, yearMonth: entry.yearMonth })
                        }}
                        className="text-xs text-indigo-500 hover:text-indigo-700 cursor-pointer"
                      >
                        Edit
                      </span>
                      <span className="text-slate-300 text-xs">{isExpanded ? '▲' : '▼'}</span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-4">
                      {Object.entries(entry.prompts || {}).map(([key, value]) => {
                        if (!value?.trim()) return null
                        return (
                          <div key={key}>
                            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                              {PROMPT_LABELS[key] || key}
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                              {value}
                            </p>
                          </div>
                        )
                      })}
                      {entry.freeformNotes?.trim() && (
                        <div>
                          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                            Free-form Notes
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {entry.freeformNotes}
                          </p>
                        </div>
                      )}
                      {!hasContent && (
                        <p className="text-sm text-slate-400 italic">No notes recorded.</p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

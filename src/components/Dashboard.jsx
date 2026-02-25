import useStore from '../store/useStore'
import {
  getCurrentYearMonth,
  formatYearMonth,
  hasEntryForMonth,
  entryCountForPersonYear,
  getCurrentYear,
} from '../utils/helpers'

export default function Dashboard({ navigate }) {
  const { settings, directReports, monthlyEntries } = useStore()
  const currentYM = getCurrentYearMonth()
  const currentYear = String(getCurrentYear())
  const pendingCount = directReports.filter(
    (p) => !hasEntryForMonth(monthlyEntries, p.id, currentYM)
  ).length

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Review Tracker</h1>
            <p className="text-xs text-slate-400 mt-0.5">{settings.leaderName}</p>
          </div>
          <button
            onClick={() => navigate('settings')}
            className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            Settings
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Month heading */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide">
            {formatYearMonth(currentYM)}
          </h2>
          {pendingCount > 0 && (
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
              {pendingCount} check-in{pendingCount !== 1 ? 's' : ''} pending
            </span>
          )}
          {pendingCount === 0 && directReports.length > 0 && (
            <span className="text-xs text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
              All logged ✓
            </span>
          )}
        </div>

        {/* Direct Reports */}
        <div className="space-y-3 mb-8">
          {directReports.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">
              <div className="text-3xl mb-3">👥</div>
              No direct reports yet.
            </div>
          ) : (
            directReports.map((person) => {
              const done = hasEntryForMonth(monthlyEntries, person.id, currentYM)
              const yearCount = entryCountForPersonYear(monthlyEntries, person.id, currentYear)
              return (
                <div
                  key={person.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex items-start justify-between mb-4">
                    <button
                      onClick={() => navigate('person', { personId: person.id })}
                      className="text-left"
                    >
                      <div className="font-medium text-slate-800 hover:text-indigo-600 transition-colors">
                        {person.name}
                      </div>
                      {person.role && (
                        <div className="text-xs text-slate-400 mt-0.5">{person.role}</div>
                      )}
                    </button>
                    <div
                      className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                        done
                          ? 'bg-green-50 text-green-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {done ? '✓ Logged' : '○ Pending'}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() =>
                        navigate('checkin', { personId: person.id, yearMonth: currentYM })
                      }
                      className={`text-sm px-4 py-2 rounded-xl font-medium transition-colors ${
                        done
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {done ? 'Edit this month' : `Log ${formatYearMonth(currentYM)}`}
                    </button>
                    <button
                      onClick={() => navigate('person', { personId: person.id })}
                      className="text-sm px-4 py-2 rounded-xl font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                    >
                      View history
                    </button>
                    <button
                      onClick={() => navigate('review', { personId: person.id })}
                      disabled={yearCount < 1}
                      title={
                        yearCount < 1
                          ? 'Add at least one monthly check-in first'
                          : `Generate review using ${yearCount} month${yearCount !== 1 ? 's' : ''} of notes`
                      }
                      className="text-sm px-4 py-2 rounded-xl font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Generate review
                      {yearCount > 0 && (
                        <span className="text-slate-400 font-normal ml-1">
                          ({yearCount}mo)
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Add Direct Report */}
        <button
          onClick={() => navigate('addperson')}
          className="w-full border-2 border-dashed border-slate-200 rounded-2xl py-4 text-sm text-slate-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors font-medium bg-transparent"
        >
          + Add direct report
        </button>
      </main>
    </div>
  )
}

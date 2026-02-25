import { useState } from 'react'
import useStore from '../store/useStore'
import { generateReview, parseSections } from '../utils/claude'
import { formatYearMonth, getCurrentYear, entriesForPersonYear } from '../utils/helpers'

const SECTIONS = [
  {
    key: 'consulting',
    label: 'Consulting Skills — Open Feedback',
    hint: 'Problem solving, client focus, adaptability, initiative',
  },
  {
    key: 'hardSkills',
    label: 'Hard Skills — Open Feedback',
    hint: 'Technical expertise, time management, analysis, strategic thinking',
  },
  {
    key: 'communication',
    label: 'Communication Skills — Open Feedback',
    hint: 'Verbal, written, active listening, collaboration',
  },
  {
    key: 'overall',
    label: 'Additional Input & Overall Thoughts',
    hint: 'Holistic year-end assessment',
  },
]

const EMPTY_SECTIONS = { consulting: '', hardSkills: '', communication: '', overall: '' }

export default function ReviewGenerator({ personId, navigate }) {
  const { settings, directReports, monthlyEntries } = useStore()
  const person = directReports.find((p) => p.id === personId)
  const currentYear = String(getCurrentYear())

  const allYears = [
    ...new Set(
      monthlyEntries
        .filter((e) => e.personId === personId)
        .map((e) => e.yearMonth.split('-')[0])
    ),
  ].sort().reverse()

  const defaultYear = allYears.includes(currentYear) ? currentYear : (allYears[0] || currentYear)
  const [selectedYear, setSelectedYear] = useState(defaultYear)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState(null)
  const [rawText, setRawText] = useState('')
  const [sections, setSections] = useState(EMPTY_SECTIONS)
  const [editedSections, setEditedSections] = useState(null)
  const [copied, setCopied] = useState({})

  const entries = entriesForPersonYear(monthlyEntries, personId, selectedYear)
  const displayedSections = editedSections || sections

  if (!person) return null

  const handleYearChange = (year) => {
    setSelectedYear(year)
    setRawText('')
    setSections(EMPTY_SECTIONS)
    setEditedSections(null)
    setError(null)
  }

  const handleGenerate = async () => {
    if (!settings.apiKey) {
      setError('No API key found. Add your Anthropic API key in Settings.')
      return
    }
    if (entries.length === 0) {
      setError('No monthly entries found for this year. Add some check-ins first.')
      return
    }
    setError(null)
    setGenerating(true)
    setRawText('')
    setSections(EMPTY_SECTIONS)
    setEditedSections(null)

    let accumulated = ''
    try {
      await generateReview({
        apiKey: settings.apiKey,
        leaderName: settings.leaderName,
        person,
        entries,
        onChunk: (text) => {
          accumulated += text
          setRawText(accumulated)
          setSections(parseSections(accumulated))
        },
      })
    } catch (err) {
      setError(
        err.message?.includes('401')
          ? 'Invalid API key. Check your key in Settings.'
          : err.message || 'Something went wrong. Check your API key and try again.'
      )
    } finally {
      setGenerating(false)
    }
  }

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text)
    setCopied((prev) => ({ ...prev, [key]: true }))
    setTimeout(() => setCopied((prev) => ({ ...prev, [key]: false })), 2000)
  }

  const handleEdit = (key, value) => {
    setEditedSections({ ...displayedSections, [key]: value })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate('person', { personId })}
            className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
          >
            ← Back
          </button>
          <div>
            <div className="font-medium text-slate-800">Year-End Review Draft</div>
            <div className="text-xs text-slate-400">{person.name}</div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Config + Generate */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
          <div className="flex items-end gap-4 mb-4">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1.5">
                Review year
              </label>
              {allYears.length > 0 ? (
                <select
                  value={selectedYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="text-sm border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
                >
                  {allYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-sm text-slate-400 py-2.5">No entries yet</div>
              )}
            </div>
            <div className="text-right pb-0.5">
              <div className="text-2xl font-semibold text-slate-700">{entries.length}</div>
              <div className="text-xs text-slate-400">month{entries.length !== 1 ? 's' : ''} of notes</div>
            </div>
          </div>

          {entries.length > 0 && (
            <div className="text-xs text-slate-400 mb-4 leading-relaxed">
              {entries.map((e) => formatYearMonth(e.yearMonth)).join(' · ')}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={generating || entries.length === 0}
            className="w-full bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {generating ? 'Generating…' : rawText ? 'Regenerate draft' : 'Generate draft'}
          </button>

          {!rawText && !generating && (
            <p className="text-xs text-slate-400 text-center mt-3 leading-relaxed">
              Claude will synthesize all {entries.length} month{entries.length !== 1 ? 's' : ''} of notes
              into draft text for each section of your performance review form.
            </p>
          )}
        </div>

        {/* Output sections */}
        {(generating || rawText) && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400 leading-relaxed">
              Review and edit the text below, then copy each section into your performance review form.
              The draft reflects your notes — you know this person best, so adjust as needed.
            </p>
            {SECTIONS.map(({ key, label, hint }) => {
              const text = displayedSections[key]
              const isLoading = generating && !text
              return (
                <div key={key} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
                    <div>
                      <div className="text-sm font-medium text-slate-700">{label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{hint}</div>
                    </div>
                    {text && (
                      <button
                        onClick={() => handleCopy(key, text)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors ml-4 whitespace-nowrap"
                      >
                        {copied[key] ? '✓ Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="p-5">
                    {isLoading ? (
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="animate-pulse">Generating…</span>
                      </div>
                    ) : (
                      <textarea
                        value={text}
                        onChange={(e) => handleEdit(key, e.target.value)}
                        rows={5}
                        className="w-full text-sm text-slate-700 leading-relaxed outline-none resize-none bg-transparent placeholder:text-slate-300"
                        placeholder="Will appear here after generation…"
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

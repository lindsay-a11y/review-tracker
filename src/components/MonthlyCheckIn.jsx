import { useState, useEffect, useRef, useCallback } from 'react'
import useStore from '../store/useStore'
import { formatYearMonth } from '../utils/helpers'

const PROMPTS = [
  {
    key: 'achievements',
    label: 'Achievements & Wins',
    placeholder: 'What significant achievements or wins did they have this month?',
  },
  {
    key: 'improvements',
    label: 'Improvements & Growth',
    placeholder: 'What improvements or growth did you notice in their work?',
  },
  {
    key: 'consultingMoments',
    label: 'Consulting & Client Moments',
    placeholder: 'Any standout consulting or client interactions worth capturing?',
  },
  {
    key: 'challengesAndAdaptability',
    label: 'Challenges & Adaptability',
    placeholder: 'How did they handle challenges, changes, or ambiguous situations?',
  },
  {
    key: 'initiativeAndProactiveness',
    label: 'Initiative & Proactiveness',
    placeholder: 'What proactive actions or initiatives did they take without being asked?',
  },
  {
    key: 'communicationHighlights',
    label: 'Communication Highlights',
    placeholder: 'Any notable presentations, written work, or team communication moments?',
  },
]

const EMPTY_PROMPTS = {
  achievements: '',
  improvements: '',
  consultingMoments: '',
  challengesAndAdaptability: '',
  initiativeAndProactiveness: '',
  communicationHighlights: '',
}

export default function MonthlyCheckIn({ personId, yearMonth, navigate }) {
  const { directReports, monthlyEntries, saveMonthlyEntry } = useStore()
  const person = directReports.find((p) => p.id === personId)
  const existing = monthlyEntries.find(
    (e) => e.personId === personId && e.yearMonth === yearMonth
  )

  const [prompts, setPrompts] = useState(() => ({
    ...EMPTY_PROMPTS,
    ...(existing?.prompts || {}),
  }))
  const [freeformNotes, setFreeformNotes] = useState(existing?.freeformNotes || '')
  const [saveStatus, setSaveStatus] = useState('saved')
  const saveTimer = useRef(null)

  const doSave = useCallback(
    (currentPrompts, currentNotes) => {
      saveMonthlyEntry({ personId, yearMonth, prompts: currentPrompts, freeformNotes: currentNotes })
      setSaveStatus('saved')
    },
    [personId, yearMonth, saveMonthlyEntry]
  )

  const scheduleAutoSave = useCallback(
    (currentPrompts, currentNotes) => {
      setSaveStatus('unsaved')
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => doSave(currentPrompts, currentNotes), 800)
    },
    [doSave]
  )

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [])

  const handlePromptChange = (key, value) => {
    const newPrompts = { ...prompts, [key]: value }
    setPrompts(newPrompts)
    scheduleAutoSave(newPrompts, freeformNotes)
  }

  const handleFreeformChange = (value) => {
    setFreeformNotes(value)
    scheduleAutoSave(prompts, value)
  }

  const handleDone = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    doSave(prompts, freeformNotes)
    navigate('person', { personId })
  }

  if (!person) return null

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('person', { personId })}
              className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
            >
              ← Back
            </button>
            <div>
              <div className="font-medium text-slate-800">{person.name}</div>
              <div className="text-xs text-slate-400">{formatYearMonth(yearMonth)}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs transition-colors ${
                saveStatus === 'saved' ? 'text-green-500' : 'text-amber-500'
              }`}
            >
              {saveStatus === 'saved' ? 'Saved' : 'Saving…'}
            </span>
            <button
              onClick={handleDone}
              className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <p className="text-sm text-slate-400">
          Answer what's relevant — skip anything that doesn't apply this month.
        </p>

        {PROMPTS.map(({ key, label, placeholder }) => (
          <div key={key} className="bg-white rounded-2xl border border-slate-200 p-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
            <textarea
              value={prompts[key]}
              onChange={(e) => handlePromptChange(key, e.target.value)}
              placeholder={placeholder}
              rows={3}
              className="w-full text-slate-700 text-sm leading-relaxed placeholder:text-slate-300 outline-none resize-none bg-transparent"
            />
          </div>
        ))}

        {/* Divider */}
        <div className="flex items-center gap-3 py-1">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-400 whitespace-nowrap">Free-form notes</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <label className="block text-sm font-medium text-slate-700 mb-1">Anything else to capture</label>
          <p className="text-xs text-slate-400 mb-3">
            No prompt — just your own notes. Useful for things you don't want to forget.
          </p>
          <textarea
            value={freeformNotes}
            onChange={(e) => handleFreeformChange(e.target.value)}
            placeholder="Notes, observations, reminders…"
            rows={4}
            className="w-full text-slate-700 text-sm leading-relaxed placeholder:text-slate-300 outline-none resize-none bg-transparent"
          />
        </div>

        <div className="pb-8">
          <button
            onClick={handleDone}
            className="w-full bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 transition-colors"
          >
            Done
          </button>
        </div>
      </main>
    </div>
  )
}

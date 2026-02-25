import { useState } from 'react'
import useStore from '../store/useStore'

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0)
  const [leaderName, setLeaderName] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [reportName, setReportName] = useState('')
  const [reportRole, setReportRole] = useState('')
  const { updateSettings, addDirectReport, completeOnboarding } = useStore()

  const handleFinish = () => {
    updateSettings({ leaderName: leaderName.trim(), apiKey: apiKey.trim() })
    addDirectReport({ name: reportName.trim(), role: reportRole.trim() })
    completeOnboarding()
    onComplete()
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 w-full max-w-lg p-8">

        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="text-center">
            <div className="text-4xl mb-4">📋</div>
            <h1 className="text-2xl font-semibold text-slate-800 mb-3">Review Tracker</h1>
            <p className="text-slate-500 mb-6 leading-relaxed text-sm">
              A lightweight monthly habit for team leaders. Capture a few notes on each direct
              report every month, then let AI help you write meaningful year-end performance reviews.
            </p>
            <ul className="text-left text-sm text-slate-600 space-y-2.5 mb-8 bg-slate-50 rounded-xl p-4">
              <li className="flex gap-2.5"><span>📝</span><span>6 quick monthly prompts per person — takes 5–15 minutes</span></li>
              <li className="flex gap-2.5"><span>🔒</span><span>All data stays in your browser only — no server, no account</span></li>
              <li className="flex gap-2.5"><span>✨</span><span>AI drafts your year-end review text from your notes</span></li>
              <li className="flex gap-2.5"><span>🔗</span><span>Share the URL with your leadership team — each person's data is their own</span></li>
            </ul>
            <button
              onClick={() => setStep(1)}
              className="w-full bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 transition-colors"
            >
              Get started
            </button>
          </div>
        )}

        {/* Step 1: Leader name */}
        {step === 1 && (
          <div>
            <div className="text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Step 1 of 3</div>
            <h2 className="text-xl font-semibold text-slate-800 mb-1.5">What's your name?</h2>
            <p className="text-slate-400 text-sm mb-6">Used in the AI-generated review text.</p>
            <input
              type="text"
              value={leaderName}
              onChange={(e) => setLeaderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && leaderName.trim() && setStep(2)}
              placeholder="Your name"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-6"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setStep(0)}
                className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 font-medium hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!leaderName.trim()}
                className="flex-1 bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 2: API key */}
        {step === 2 && (
          <div>
            <div className="text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Step 2 of 3</div>
            <h2 className="text-xl font-semibold text-slate-800 mb-1.5">Anthropic API key</h2>
            <p className="text-slate-400 text-sm mb-4 leading-relaxed">
              Needed to generate AI review drafts. Get one at{' '}
              <a
                href="https://console.anthropic.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline"
              >
                console.anthropic.com
              </a>
              .
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5 text-xs text-amber-800 leading-relaxed">
              <strong>Security note:</strong> Your key is stored only in your browser's local storage —
              it never leaves your device and is only sent directly to Anthropic when generating reviews.
              Don't share your browser profile or exported backup files with others.
            </div>
            <div className="relative mb-6">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && apiKey.trim() && setStep(3)}
                placeholder="sk-ant-..."
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-16 font-mono text-sm"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 font-medium hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!apiKey.trim()}
                className="flex-1 bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: First direct report */}
        {step === 3 && (
          <div>
            <div className="text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Step 3 of 3</div>
            <h2 className="text-xl font-semibold text-slate-800 mb-1.5">Add your first direct report</h2>
            <p className="text-slate-400 text-sm mb-6">You can add more people from the dashboard anytime.</p>
            <div className="space-y-3 mb-6">
              <input
                type="text"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="Name"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <input
                type="text"
                value={reportRole}
                onChange={(e) => setReportRole(e.target.value)}
                placeholder="Role or title (optional)"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 font-medium hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                disabled={!reportName.trim()}
                className="flex-1 bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Start tracking
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

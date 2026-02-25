import { useState } from 'react'
import useStore from '../store/useStore'

export default function AddPersonView({ navigate }) {
  const { addDirectReport } = useStore()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')

  const handleAdd = () => {
    if (!name.trim()) return
    addDirectReport({ name: name.trim(), role: role.trim() })
    navigate('dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate('dashboard')}
            className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
          >
            ← Back
          </button>
          <div className="font-medium text-slate-800">Add Direct Report</div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="Full name"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Role <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="e.g. Senior Consultant, Analyst"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('dashboard')}
              className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!name.trim()}
              className="flex-1 bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Add person
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

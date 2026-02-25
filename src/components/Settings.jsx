import { useState, useRef } from 'react'
import useStore from '../store/useStore'

function EditPersonRow({ person, onSave, onCancel }) {
  const [name, setName] = useState(person.name)
  const [role, setRole] = useState(person.role || '')
  return (
    <div className="flex items-center gap-2 flex-1">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        autoFocus
      />
      <input
        type="text"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        placeholder="Role"
        className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        onClick={() => name.trim() && onSave({ name: name.trim(), role: role.trim() })}
        className="text-xs text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
      >
        Save
      </button>
      <button
        onClick={onCancel}
        className="text-xs text-slate-400 hover:text-slate-600 whitespace-nowrap"
      >
        Cancel
      </button>
    </div>
  )
}

export default function Settings({ navigate }) {
  const {
    settings,
    updateSettings,
    directReports,
    addDirectReport,
    updateDirectReport,
    removeDirectReport,
    exportData,
    importData,
    resetAll,
  } = useStore()

  const [leaderName, setLeaderName] = useState(settings.leaderName)
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)
  const [editingPerson, setEditingPerson] = useState(null)
  const [showAddPerson, setShowAddPerson] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const importRef = useRef(null)

  const handleSave = () => {
    updateSettings({ leaderName: leaderName.trim(), apiKey: apiKey.trim() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleAddPerson = () => {
    if (!newName.trim()) return
    addDirectReport({ name: newName.trim(), role: newRole.trim() })
    setNewName('')
    setNewRole('')
    setShowAddPerson(false)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        importData(data)
        alert('Data imported successfully.')
      } catch {
        alert('Failed to import — invalid file format.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate('dashboard')}
            className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
          >
            ← Back
          </button>
          <div className="font-medium text-slate-800">Settings</div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Your profile</h2>
          <div className="space-y-3 mb-4">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Your name</label>
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">
                Anthropic API key
                <span className="ml-1 text-slate-300">(stored locally in your browser)</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-16 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            {saved ? 'Saved ✓' : 'Save changes'}
          </button>
        </div>

        {/* Direct Reports */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700">Direct reports</h2>
            <button
              onClick={() => setShowAddPerson(!showAddPerson)}
              className="text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              + Add
            </button>
          </div>

          {showAddPerson && (
            <div className="bg-slate-50 rounded-xl p-4 mb-4 space-y-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Role (optional)"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleAddPerson}
                  disabled={!newName.trim()}
                  className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => { setShowAddPerson(false); setNewName(''); setNewRole('') }}
                  className="text-sm border border-slate-200 text-slate-600 px-4 py-2 rounded-lg font-medium hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {directReports.length === 0 ? (
            <div className="text-sm text-slate-400 text-center py-4">No direct reports added.</div>
          ) : (
            <div className="space-y-1">
              {directReports.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0"
                >
                  {editingPerson === person.id ? (
                    <EditPersonRow
                      person={person}
                      onSave={(updates) => {
                        updateDirectReport(person.id, updates)
                        setEditingPerson(null)
                      }}
                      onCancel={() => setEditingPerson(null)}
                    />
                  ) : (
                    <>
                      <div>
                        <div className="text-sm font-medium text-slate-700">{person.name}</div>
                        {person.role && (
                          <div className="text-xs text-slate-400">{person.role}</div>
                        )}
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setEditingPerson(person.id)}
                          className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Remove ${person.name}? This will also delete all their monthly entries.`
                              )
                            ) {
                              removeDirectReport(person.id)
                            }
                          }}
                          className="text-xs text-red-400 hover:text-red-600 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Data & Backup */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-2">Data & backup</h2>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Export your data to back it up or transfer it to another device or browser. Import to restore.
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={exportData}
              className="text-sm border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Export JSON
            </button>
            <button
              onClick={() => importRef.current?.click()}
              className="text-sm border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Import JSON
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-2xl border border-red-100 p-5">
          <h2 className="text-sm font-semibold text-red-600 mb-2">Danger zone</h2>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-sm text-red-500 hover:text-red-700 transition-colors"
            >
              Delete all data
            </button>
          ) : (
            <div>
              <p className="text-sm text-slate-600 mb-3">
                This will permanently delete all entries, direct reports, and settings. Cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="text-sm border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    resetAll()
                    setConfirmReset(false)
                  }}
                  className="text-sm bg-red-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-red-600 transition-colors"
                >
                  Yes, delete everything
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

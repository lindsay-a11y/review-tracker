import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'

const useStore = create(
  persist(
    (set, get) => ({
      // Settings
      settings: {
        leaderName: '',
        apiKey: '',
      },
      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      // Onboarding
      onboardingComplete: false,
      completeOnboarding: () => set({ onboardingComplete: true }),

      // Direct Reports
      directReports: [],
      addDirectReport: (person) =>
        set((state) => ({
          directReports: [...state.directReports, { ...person, id: uuidv4() }],
        })),
      updateDirectReport: (id, updates) =>
        set((state) => ({
          directReports: state.directReports.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),
      removeDirectReport: (id) =>
        set((state) => ({
          directReports: state.directReports.filter((p) => p.id !== id),
          monthlyEntries: state.monthlyEntries.filter((e) => e.personId !== id),
        })),

      // Monthly Entries
      monthlyEntries: [],
      saveMonthlyEntry: (entry) =>
        set((state) => {
          const existing = state.monthlyEntries.find(
            (e) => e.personId === entry.personId && e.yearMonth === entry.yearMonth
          )
          if (existing) {
            return {
              monthlyEntries: state.monthlyEntries.map((e) =>
                e.id === existing.id
                  ? { ...existing, ...entry, updatedAt: new Date().toISOString() }
                  : e
              ),
            }
          }
          return {
            monthlyEntries: [
              ...state.monthlyEntries,
              {
                ...entry,
                id: uuidv4(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
          }
        }),
      deleteMonthlyEntry: (id) =>
        set((state) => ({
          monthlyEntries: state.monthlyEntries.filter((e) => e.id !== id),
        })),

      // Export / Import
      exportData: () => {
        const state = get()
        const data = {
          settings: state.settings,
          directReports: state.directReports,
          monthlyEntries: state.monthlyEntries,
          onboardingComplete: state.onboardingComplete,
          exportedAt: new Date().toISOString(),
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `review-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
        a.click()
        URL.revokeObjectURL(url)
      },
      importData: (data) => {
        set({
          settings: data.settings || { leaderName: '', apiKey: '' },
          directReports: data.directReports || [],
          monthlyEntries: data.monthlyEntries || [],
          onboardingComplete: data.onboardingComplete || false,
        })
      },

      resetAll: () =>
        set({
          settings: { leaderName: '', apiKey: '' },
          directReports: [],
          monthlyEntries: [],
          onboardingComplete: false,
        }),
    }),
    {
      name: 'review-tracker-storage',
    }
  )
)

export default useStore

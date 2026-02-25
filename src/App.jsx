import { useState } from 'react'
import useStore from './store/useStore'
import Onboarding from './components/Onboarding'
import Dashboard from './components/Dashboard'
import MonthlyCheckIn from './components/MonthlyCheckIn'
import PersonView from './components/PersonView'
import ReviewGenerator from './components/ReviewGenerator'
import Settings from './components/Settings'
import AddPersonView from './components/AddPersonView'

export default function App() {
  const { onboardingComplete } = useStore()
  const [view, setView] = useState({ name: 'dashboard' })

  const navigate = (name, params = {}) => {
    setView({ name, ...params })
    window.scrollTo(0, 0)
  }

  if (!onboardingComplete) {
    return <Onboarding onComplete={() => navigate('dashboard')} />
  }

  if (view.name === 'dashboard') return <Dashboard navigate={navigate} />
  if (view.name === 'checkin')
    return (
      <MonthlyCheckIn
        personId={view.personId}
        yearMonth={view.yearMonth}
        navigate={navigate}
      />
    )
  if (view.name === 'person')
    return <PersonView personId={view.personId} navigate={navigate} />
  if (view.name === 'review')
    return <ReviewGenerator personId={view.personId} navigate={navigate} />
  if (view.name === 'settings') return <Settings navigate={navigate} />
  if (view.name === 'addperson') return <AddPersonView navigate={navigate} />

  return <Dashboard navigate={navigate} />
}

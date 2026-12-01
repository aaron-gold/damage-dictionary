import React, { createContext, useContext, useState, useEffect, useMemo } from 'react'
import { Routes, Route, useParams, useNavigate } from 'react-router-dom'
import { LIB_URL, FLEET_BRANDS, DEFAULT_BRAND } from './constants'
import Shell from './components/Shell'

// ── Fleet theme context ───────────────────────────────────────────────────────
export const FleetContext = createContext({ brand: DEFAULT_BRAND, fleet: null })
export const useFleet = () => useContext(FleetContext)

// ── Data context ──────────────────────────────────────────────────────────────
export const DataContext = createContext({ data: null, error: null, loading: true })
export const useData = () => useContext(DataContext)

function DataProvider({ children }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(LIB_URL)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(d => {
        const local = (() => {
          try { return JSON.parse(localStorage.getItem('dd_local_entries') || '[]') }
          catch { return [] }
        })()
        setData([...d, ...local])
      })
      .catch(e => setError(e.message))
  }, [])

  return (
    <DataContext.Provider value={{ data, error, loading: !data && !error }}>
      {children}
    </DataContext.Provider>
  )
}

// ── Fleet route wrapper ───────────────────────────────────────────────────────
function FleetRoute() {
  const { fleetId } = useParams()
  const brand = FLEET_BRANDS[fleetId] || DEFAULT_BRAND
  return (
    <FleetContext.Provider value={{ brand, fleet: fleetId || null }}>
      <Shell />
    </FleetContext.Provider>
  )
}

// ── Root app ──────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <DataProvider>
      <Routes>
        <Route path="/fleet/:fleetId/*" element={<FleetRoute />} />
        <Route path="/*" element={
          <FleetContext.Provider value={{ brand: DEFAULT_BRAND, fleet: null }}>
            <Shell />
          </FleetContext.Provider>
        } />
      </Routes>
    </DataProvider>
  )
}

import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles/lobby.css'
import { loadAdjust, applyAdjust } from './photoAdjust'

applyAdjust(loadAdjust())

ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <App />
  </HashRouter>
)

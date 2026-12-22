import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { resetOldSaves } from './game/reset'
import './index.css'

// Before anything reads a save
resetOldSaves()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

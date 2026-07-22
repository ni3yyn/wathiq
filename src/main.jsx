import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './App.css' // <--- ADD THIS LINE to load your global green background styles correctly

if (typeof window !== 'undefined' && window.location.hostname === 'wathiq.firebaseapp.com') {
  window.location.replace('https://wathiq.web.app' + window.location.pathname + window.location.search);
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <App />
)
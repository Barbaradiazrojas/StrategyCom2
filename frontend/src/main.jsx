import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { AccountDataProvider } from './context/AccountDataContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <AccountDataProvider>
        <App />
      </AccountDataProvider>
    </AuthProvider>
  </React.StrictMode>,
)

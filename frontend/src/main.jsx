import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: 'bg-card border-border text-white shadow-lg font-sans',
            success: '!bg-green-600 !text-white !border-green-600',
            error: '!bg-red-600 !text-white !border-red-600',
          }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)

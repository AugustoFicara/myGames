import { BrowserRouter as Router } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { useState } from 'react'
import { AuthPage } from './pages/AuthPage'

function App() {

  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  if (!token) {
    return (
      <div data-bs-theme="dark" className="min-vh-100 text-bg-dark">
        <AuthPage
          onLoginSuccess={() => {
            setToken(localStorage.getItem('token'));
          }}
        />
      </div>
    );
  }

  return (
    <Router>
      <div data-bs-theme="dark" className="min-vh-100 text-bg-dark">
        <AppRoutes />
      </div>
    </Router>
  )
}

export default App
import { BrowserRouter as Router } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { useState, useEffect } from 'react'
import { AuthPage } from './pages/AuthPage'

function App() {

  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isServerReady, setIsServerReady] = useState(false);
  const [progress, setProgress] = useState(10);
  const [loadingText, setLoadingText] = useState('Conectando con el servidor...');

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

  useEffect(() => {
    let isMounted = true;
    let attempts = 0;

    // Simular avance suave de la barra mientras Render despierta
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return 92; // Se queda en 92% hasta que responda de verdad
        return prev + (prev < 50 ? 4 : 1.5);
      });
    }, 800);

    const checkServer = async () => {
      try {
        // Hacemos un ping liviano (cualquier respuesta HTTP significa que el servidor ya despertó)
        await fetch(`${apiUrl}/api/auth/ping`, { method: 'GET' });
        if (isMounted) {
          setProgress(100);
          setLoadingText('¡Conectado!');
          setTimeout(() => setIsServerReady(true), 400);
        }
      } catch {
        attempts++;
        if (isMounted) {
          if (attempts >= 2) {
            setLoadingText('Despertando el servidor en la nube (puede tardar hasta 50s)...');
          }
          // Reintentar cada 3 segundos
          setTimeout(checkServer, 3000);
        }
      }
    };

    checkServer();

    return () => {
      isMounted = false;
      clearInterval(progressInterval);
    };
  }, [apiUrl]);

  // Pantalla de carga mientras conecta con Render
  if (!isServerReady) {
    return (
      <div
        data-bs-theme="dark"
        className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-bg-dark px-3"
        style={{ backgroundColor: '#121212' }}
      >
        <div className="text-center w-100" style={{ maxWidth: '380px' }}>
          <h1 className="fw-bold text-white mb-2">
            myGames<span className="text-success">2027</span>
          </h1>
          <p className="text-muted small mb-4">{loadingText}</p>

          <div
            className="progress bg-secondary bg-opacity-25"
            style={{ height: '10px', borderRadius: '999px' }}
          >
            <div
              className="progress-bar progress-bar-striped progress-bar-animated bg-success"
              role="progressbar"
              style={{
                width: `${progress}%`,
                transition: 'width 0.5s ease',
                borderRadius: '999px',
              }}
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>

          <p className="text-secondary mt-3 mb-0" style={{ fontSize: '0.8rem' }}>
            {Math.round(progress)}%
          </p>
        </div>
      </div>
    );
  }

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
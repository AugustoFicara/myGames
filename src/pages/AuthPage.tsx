import { useState, useEffect, type FormEvent } from 'react';

interface AuthPageProps {
    onLoginSuccess: () => void;
}

export default function AuthPage({ onLoginSuccess }: AuthPageProps) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    // Detectar si el usuario entró desde el enlace de confirmación del mail
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const verifyToken = params.get('verifyToken');

        if (verifyToken) {
            setIsLoading(true);
            fetch(`${apiUrl}/api/auth/verify?token=${encodeURIComponent(verifyToken)}`)
                .then(async (res) => {
                    const data = await res.json();
                    if (res.ok) {
                        setSuccessMessage(data.message || '¡Cuenta confirmada! Ya podés iniciar sesión.');
                        setIsRegister(false);
                    } else {
                        setError(data.message || 'El enlace de confirmación es inválido o expiró.');
                    }
                })
                .catch(() => {
                    setError('No se pudo conectar con el servidor para verificar la cuenta.');
                })
                .finally(() => {
                    setIsLoading(false);
                    // Limpiar el token de la barra de direcciones
                    window.history.replaceState({}, document.title, window.location.pathname);
                });
        }
    }, [apiUrl]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsLoading(true);

        const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
        const payload = isRegister
            ? { username, email, password }
            : { email, password };

        try {
            const response = await fetch(`${apiUrl}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || 'Ocurrió un error al procesar la solicitud.');
                return;
            }

            if (isRegister) {
                setSuccessMessage(data.message || '¡Cuenta creada! Revisá tu correo para confirmarla.');
                setIsRegister(false);
                setPassword('');
            } else {
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                onLoginSuccess();
            }
        } catch (err) {
            setError('Failed to fetch');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100" style={{ backgroundColor: '#121212' }}>
            <div className="card border-secondary shadow-lg p-4" style={{ width: '100%', maxWidth: '400px', backgroundColor: '#181818' }}>
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-white mb-1">
                        MyGames <span className="text-success">2027</span>
                    </h2>
                    <p className="text-muted small mb-0">
                        {isRegister ? 'Creá tu cuenta para guardar tu colección' : 'Iniciá sesión en tu colección'}
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger py-2 small" role="alert">
                        {error}
                    </div>
                )}

                {successMessage && (
                    <div className="alert alert-success py-2 small" role="alert">
                        {successMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="mb-3">
                            <label className="form-label text-muted small">Usuario</label>
                            <input
                                type="text"
                                required
                                className="form-control bg-dark text-white border-secondary"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label text-muted small">Email</label>
                        <input
                            type="email"
                            required
                            className="form-control bg-dark text-white border-secondary"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label text-muted small">Contraseña</label>
                        <input
                            type="password"
                            required
                            className="form-control bg-dark text-white border-secondary"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn btn-success w-100 fw-bold mb-3"
                    >
                        {isLoading ? 'Procesando...' : isRegister ? 'Registrarme' : 'Iniciar sesión'}
                    </button>
                </form>

                <div className="text-center">
                    <button
                        type="button"
                        className="btn btn-link text-muted text-decoration-none small p-0"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                            setSuccessMessage('');
                        }}
                    >
                        {isRegister ? '¿Ya tenés cuenta? Iniciá sesión' : '¿No tenés cuenta? Registrate'}
                    </button>
                </div>
            </div>
        </div>
    );
}
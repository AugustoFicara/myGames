import { useState } from 'react';

interface AuthProps {
    onLoginSuccess: (token: string, username: string) => void;
}

export function AuthPage({ onLoginSuccess }: AuthProps) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
        const body = isRegister ? { username, email, password } : { email, password };

        try {
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Credenciales inválidas');

            localStorage.setItem('token', data.token);
            localStorage.setItem('username', data.username);
            onLoginSuccess(data.token, data.username);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark text-light p-3">
            <div className="card bg-black border-secondary p-4 shadow-lg" style={{ maxWidth: '400px', width: '100%' }}>
                <div className="text-center mb-4">
                    <h4 className="fw-bold mb-0">
                        MyGames <span className="text-success">2027</span>
                    </h4>
                    <small className="text-secondary">
                        {isRegister ? 'Creá tu cuenta para guardar tu colección' : 'Ingresá a tu colección'}
                    </small>
                </div>

                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="mb-3">
                            <label className="form-label small text-secondary">Usuario</label>
                            <input
                                type="text"
                                className="form-control bg-dark text-light border-secondary"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label small text-secondary">Email</label>
                        <input
                            type="email"
                            className="form-control bg-dark text-light border-secondary"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label small text-secondary">Contraseña</label>
                        <input
                            type="password"
                            className="form-control bg-dark text-light border-secondary"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-success w-100 fw-semibold" disabled={loading}>
                        {loading ? 'Cargando...' : isRegister ? 'Registrarme' : 'Ingresar'}
                    </button>
                </form>

                <div className="text-center mt-3">
                    <button
                        type="button"
                        className="btn btn-link btn-sm text-secondary text-decoration-none"
                        onClick={() => setIsRegister(!isRegister)}
                    >
                        {isRegister ? '¿Ya tenés cuenta? Iniciá sesión' : '¿No tenés cuenta? Registrate acá'}
                    </button>
                </div>
            </div>
        </div>
    );
}
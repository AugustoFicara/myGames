import type { Game } from '../types/Game';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/games`;

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

const handleUnauthorized = (status: number) => {
    if (status === 401 || status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.reload();
    }
};

export const getGames = async (): Promise<Game[]> => {
    const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        handleUnauthorized(response.status);
        throw new Error('Error al obtener los juegos');
    }
    return response.json();
};

export const createGame = async (game: Game): Promise<Game> => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(game),
    });
    if (!response.ok) {
        handleUnauthorized(response.status);
        throw new Error('Error al crear el juego');
    }
    return response.json();
};

export const updateGame = async (id: number, game: Game): Promise<Game> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(game),
    });
    if (!response.ok) {
        handleUnauthorized(response.status);
        throw new Error('Error al actualizar el juego');
    }
    return response.json();
};

export const deleteGame = async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        handleUnauthorized(response.status);
        throw new Error('Error al eliminar el juego');
    }
};
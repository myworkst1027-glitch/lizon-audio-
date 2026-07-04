const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Thin fetch wrapper that normalizes error handling for the REST API.
 */
const request = async (path, options = {}) => {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok || !data?.success) {
    throw new Error(data?.message || 'Something went wrong. Please try again.');
  }
  return data.data;
};

export const api = {
  getListenerCount: () => request('/stats/listeners'),
  createRoom: (payload) =>
    request('/rooms', { method: 'POST', body: JSON.stringify(payload) }),
  getRoomInfo: (roomId) => request(`/rooms/${roomId}`),
  joinRoom: (roomId, payload) =>
    request(`/rooms/${roomId}/join`, { method: 'POST', body: JSON.stringify(payload) }),
};

export default api;

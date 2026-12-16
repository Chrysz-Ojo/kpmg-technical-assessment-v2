const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Thin fetch wrapper: builds the URL, attaches the JWT when present, and
// normalizes errors into a single shape the UI can render consistently.
async function request(path, { method = 'GET', token, body, query } = {}) {
  const url = new URL(path, BASE_URL);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error('Could not reach the API. Is the backend running?');
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // No/invalid JSON body — fall through to status-based handling below.
  }

  if (!response.ok) {
    throw new Error((payload && payload.error) || `Request failed with status ${response.status}`);
  }

  return payload;
}

export const api = {
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),

  getTasks: ({ token, status, page, limit }) =>
    request('/api/tasks', { token, query: { status, page, limit } }),

  createTask: (token, task) => request('/api/tasks', { method: 'POST', token, body: task }),

  updateTask: (token, id, fields) => request(`/api/tasks/${id}`, { method: 'PUT', token, body: fields }),

  deleteTask: (token, id) => request(`/api/tasks/${id}`, { method: 'DELETE', token }),
};

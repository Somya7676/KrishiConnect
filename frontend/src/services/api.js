
export const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const TOKEN_KEY = 'krishiconnect_token';

export const getToken = () => {
  return (
    sessionStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem('token') ||
    ''
  );
};

export const saveToken = (token) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem('token', token);
};

export const clearToken = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem('token');
};

export async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed: ${response.status}`
    );
  }

  return data;
}

export const imageUrl = (item) => {
  const raw = typeof item === 'string' ? item : item?.url;

  if (!raw) {
    return 'https://placehold.co/900x650/eaf2e8/315b3b?text=KrishiConnect';
  }

  if (raw.startsWith('http')) {
    return raw;
  }

  return `${API}${raw.startsWith('/') ? '' : '/'}${raw}`;
};

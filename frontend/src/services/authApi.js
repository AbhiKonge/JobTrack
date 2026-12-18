
const apiRoot = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const authUrl = `${apiRoot}/auth`;

async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${authUrl}${endpoint}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Could not reach JobTrack. Check that the API server is running.'
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail =
      payload.details && Object.values(payload.details)[0];

    throw new Error(
      detail || payload.message || 'Authentication request failed.'
    );
  }

  return payload;
}

const authApi = {
  async register(userData) {
    const result = await request('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return result.user;
  },

  async login(credentials) {
    const result = await request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    return result.user;
  },

  async logout() {
    return request('/logout', {
      method: 'POST',
    });
  },

  async getCurrentUser() {
    const result = await request('/me');
    return result.user;
  },
};

export default authApi;

const apiRoot = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const applicationsUrl = `${apiRoot}/applications`;

async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(`${applicationsUrl}${path}`, {
  ...options,
  credentials: 'include',
  headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Could not reach JobTrack. Check that the API server is running.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.details && Object.values(payload.details)[0];
    throw new Error(detail || payload.message || 'The request could not be completed.');
  }
  return payload;
}

function toQueryString(filters = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value != null) query.set(key, value);
  }
  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

const applicationsApi = {
  async list(filters) {
    const result = await request(toQueryString(filters));
    return result.applications;
  },
  async get(id) {
    const result = await request(`/${encodeURIComponent(id)}`);
    return result.application;
  },
  async create(application) {
    const result = await request('', {
      method: 'POST',
      body: JSON.stringify(application),
    });
    return result.application;
  },
  async update(id, application) {
    const result = await request(`/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(application),
    });
    return result.application;
  },
  async remove(id) {
    return request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};

export default applicationsApi;

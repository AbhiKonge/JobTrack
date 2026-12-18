const apiRoot = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const activitiesUrl = `${apiRoot}/activities`;

const activityApi = {
  async list({ page = 1, limit = 5, applicationId } = {}) {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (applicationId) query.set('applicationId', applicationId);

    let response;
    try {
      response = await fetch(`${activitiesUrl}?${query}`, {
  credentials: 'include',
});
    } catch {
      throw new Error('Could not reach JobTrack. Check that the API server is running.');
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || 'Activity could not be loaded.');
    }
    return {
      activities: payload.activities || [],
      pagination: payload.pagination || { page, limit, total: 0, totalPages: 0 },
    };
  },
};

export default activityApi;

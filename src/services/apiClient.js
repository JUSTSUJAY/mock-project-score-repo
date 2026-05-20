async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Request failed');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const apiClient = {
  async createTask(token, input) {
    const result = await request('/tasks', { method: 'POST', token, body: JSON.stringify(input) });
    return result.task;
  },
  async getBreakdown(token, input) {
    const result = await request('/ai/breakdown', { method: 'POST', token, body: JSON.stringify(input) });
    return result.breakdown;
  }
};

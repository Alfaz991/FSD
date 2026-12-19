const API_BASE = '/api/reports';

async function parseJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function fetchReports({ search = '', type = 'All', sort = 'newest' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (type && type !== 'All') params.set('type', type);
  if (sort) params.set('sort', sort);

  const queryString = params.toString();
  const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

  const response = await fetch(url);
  const data = await parseJson(response);

  if (!response.ok) {
    throw new Error(data?.message || 'Could not load campus reports.');
  }
  return data;
}

export async function createReport(payload) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson(response);

  if (!response.ok) {
    const error = new Error(data?.message || 'Failed to submit report.');
    error.fieldErrors = data?.errors || {};
    throw error;
  }
  return data;
}

export async function deleteReport(id) {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await parseJson(response);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to delete report.');
  }
  return data;
}

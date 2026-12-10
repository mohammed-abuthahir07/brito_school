import { request } from './api';

export const publicService = {
  async getAnnouncements(params = {}, options = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/public/announcements${query ? `?${query}` : ''}`;
    return request(endpoint, { method: 'GET', cache: 'no-cache', ...options });
  },

  async getCalendars(params = {}, options = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/public/calendars${query ? `?${query}` : ''}`;
    return request(endpoint, { method: 'GET', cache: 'no-cache', ...options });
  },

  async getGalleries(params = {}, options = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/public/galleries${query ? `?${query}` : ''}`;
    return request(endpoint, { method: 'GET', cache: 'no-cache', ...options });
  },

  async getDailyKural(options = {}) {
    return request('/api/public/thirukkural/daily', { method: 'GET', ...options });
  },

  async getKurals(params = {}, options = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/public/thirukkural${query ? `?${query}` : ''}`;
    return request(endpoint, { method: 'GET', ...options });
  },

  async registerAlumni(data, options = {}) {
    return request('/api/public/alumni/register', {
      method: 'POST',
      body: data,
      timeoutMs: 20000,
      ...options,
    });
  },

  async checkHealth(options = {}) {
    return request('/health', { method: 'GET', timeoutMs: 8000, ...options });
  },
};

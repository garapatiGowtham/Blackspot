const isLocalDevelopment =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

const normalizeUrl = (value) => value?.replace(/\/$/, '');

export const API_URL = normalizeUrl(
  process.env.REACT_APP_API_URL || (isLocalDevelopment ? 'http://localhost:5000/api' : '/api')
);

export const SOCKET_URL = normalizeUrl(
  process.env.REACT_APP_SOCKET_URL || (isLocalDevelopment ? 'http://localhost:5000' : '')
);

export const SOCKET_ENABLED =
  process.env.REACT_APP_ENABLE_SOCKET === 'true' && Boolean(SOCKET_URL);

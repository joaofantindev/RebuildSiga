export type SigaUser = {
  id: string;
  nome: string;
  email: string;
  roles: string[];
  matricula?: string;
};

const ACCESS_KEY = 'siga.accessToken';
const REFRESH_KEY = 'siga.refreshToken';
const USER_KEY = 'siga.user';

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const getUser = (): SigaUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SigaUser;
  } catch {
    return null;
  }
};

export const setSession = (session: { accessToken: string; refreshToken: string; user: SigaUser }) => {
  localStorage.setItem(ACCESS_KEY, session.accessToken);
  localStorage.setItem(REFRESH_KEY, session.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
};

export const clearSession = () => {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
};

export const authHeaders = (): HeadersInit => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

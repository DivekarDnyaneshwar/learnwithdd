// Simple session management using in-memory store
// In production use JWT or next-auth

const SESSIONS = {};

export function createSession(username, userData) {
  const token = 'tok_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  SESSIONS[token] = {
    username,
    ...userData,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };
  return token;
}

export function getSession(token) {
  if (!token) return null;
  const session = SESSIONS[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete SESSIONS[token];
    return null;
  }
  return session;
}

export function destroySession(token) {
  if (token) delete SESSIONS[token];
}

export function getTokenFromCookie(cookieHeader) {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(';').reduce((acc, c) => {
    const [k, v] = c.trim().split('=');
    acc[k] = v;
    return acc;
  }, {});
  return cookies['learnwithdd_telecom_token'] || null;
}
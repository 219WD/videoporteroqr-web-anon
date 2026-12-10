export type AnonymousMode = 'chat';

export type AnonymousChatSession = {
  conversationId: string;
  guestToken: string;
  guestFullName: string;
  initialMessage?: string;
  qrCode: string;
  hostName: string;
  hostId: string;
  mode: AnonymousMode;
  expiresAt?: string | null;
};

const STORAGE_KEY = 'anon-flow-session';
const GUEST_TOKEN_KEY = 'anon-flow-guest-token';
const GUEST_NAME_KEY = 'anon-flow-guest-name';

function clearLegacyPersistentSession() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(GUEST_TOKEN_KEY);
  localStorage.removeItem(GUEST_NAME_KEY);
}

export function saveChatSession(session: AnonymousChatSession) {
  clearLegacyPersistentSession();
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  sessionStorage.setItem(GUEST_TOKEN_KEY, session.guestToken);
  sessionStorage.setItem(GUEST_NAME_KEY, session.guestFullName);
}

export function loadChatSession(): AnonymousChatSession | null {
  clearLegacyPersistentSession();
  const raw = sessionStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AnonymousChatSession;
  } catch {
    return null;
  }
}

export function clearChatSession() {
  clearLegacyPersistentSession();
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(GUEST_TOKEN_KEY);
  sessionStorage.removeItem(GUEST_NAME_KEY);
}

export function getGuestToken() {
  clearLegacyPersistentSession();
  return sessionStorage.getItem(GUEST_TOKEN_KEY);
}

export function getGuestName() {
  clearLegacyPersistentSession();
  return sessionStorage.getItem(GUEST_NAME_KEY) || '';
}

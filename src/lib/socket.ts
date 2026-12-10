import { io, Socket } from 'socket.io-client';
import { requireStagingUrl } from './stagingUrl';

const socketUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
if (import.meta.env.MODE === 'staging' && import.meta.env.VITE_DEPLOYMENT_ENV !== 'staging') {
  throw new Error('Staging build requires VITE_DEPLOYMENT_ENV=staging');
}
if (!socketUrl) throw new Error('VITE_SOCKET_URL or VITE_BACKEND_URL is required for production');
if (!import.meta.env.DEV && new URL(socketUrl).protocol !== 'https:') throw new Error('VITE_SOCKET_URL must use HTTPS in production');
if (import.meta.env.VITE_DEPLOYMENT_ENV === 'staging') requireStagingUrl('VITE_SOCKET_URL', socketUrl);

let socket: Socket | null = null;
let activeToken: string | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(socketUrl, {
      transports: ['websocket'],
      forceNew: false,
      reconnection: true,
      autoConnect: false,
    });
  }

  return socket;
}

export function connectSocket(token?: string | null) {
  const currentSocket = getSocket();
  if (token) {
    if (activeToken && activeToken !== token && currentSocket.connected) currentSocket.disconnect();
    currentSocket.auth = { protocolVersion: 2, token };
    activeToken = token;
  }
  if (!currentSocket.connected) {
    currentSocket.connect();
  }

  return currentSocket;
}

export function disconnectSocket() {
  if (!socket) {
    return;
  }

  socket.disconnect();
  socket = null;
  activeToken = null;
}

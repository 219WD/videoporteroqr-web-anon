import { io, Socket } from 'socket.io-client';
import { resolveDeploymentUrl } from './deploymentUrl';

const configuredSocketUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
const socketUrl = resolveDeploymentUrl('VITE_SOCKET_URL', configuredSocketUrl, {
  mode: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
  deploymentEnv: import.meta.env.VITE_DEPLOYMENT_ENV,
});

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

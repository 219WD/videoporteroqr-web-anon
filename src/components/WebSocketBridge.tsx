import React, { useEffect, useRef } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../lib/socket';
import { createLogger } from '../utils/logger';
import { clearChatSession, getGuestToken } from '../lib/session';

const log = createLogger('socket-bridge');

export function WebSocketBridge() {
  const socketRef = useRef<ReturnType<typeof getSocket> | null>(null);

  useEffect(() => {
    const token = getGuestToken();
    if (!token) return undefined;
    const socket = connectSocket(token);
    socketRef.current = socket;

    socket.on('connect', () => {
      log.info('authenticated connect');
    });
    socket.on('disconnect', (reason) => {
      log.info('disconnect', { reason: reason || null });
    });
    const handleConnectError = () => { clearChatSession(); };
    socket.on('connect_error', handleConnectError);

    return () => {
      socketRef.current?.disconnect();
      socketRef.current?.off('connect_error', handleConnectError);
      disconnectSocket();
      socketRef.current = null;
    };
  }, []);

  return null;
}

import { io } from 'socket.io-client';

// Use origin if VITE_WS_URL is not set
const socketUrl = import.meta.env.VITE_WS_URL || window.location.origin;

const socket = io(socketUrl, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  path: '/socket.io/',
  transports: ['polling', 'websocket'],
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

if (import.meta.env.VITE_ENV === 'development') {
  socket.on('connect', () => console.log('[Socket] Connected:', socket.id));
  socket.on('disconnect', (reason) => console.log('[Socket] Disconnected:', reason));
  socket.on('connect_error', (err) => console.error('[Socket] Connection Error:', err.message));
}

export default socket;

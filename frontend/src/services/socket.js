import { io } from 'socket.io-client';

let socket;

function getBaseUrl() {
  const api = import.meta.env.VITE_API_URL || '/api';
  if (/^https?:\/\//i.test(api)) return api.replace(/\/api\/?$/, '');
  return window.location.origin;
}

export function getSocket() {
  if (socket) return socket;
  socket = io(getBaseUrl(), { withCredentials: true, autoConnect: false, transports: ['websocket', 'polling'] });
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}

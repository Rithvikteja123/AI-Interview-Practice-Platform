import { io } from 'socket.io-client';

// Fallback to port 5001 matching the backend server port
const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

// Setup single socket client instance with autoConnect disabled
// We will manually trigger socket.connect() once auth is validated
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ['websocket'],
});

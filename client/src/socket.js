import { io } from 'socket.io-client';

/**
 * Single shared socket instance for the whole app.
 *
 * In dev:  Vite proxies /socket.io → localhost:3001, so we connect to
 *          window.location.origin (localhost:5173) and let the proxy do the rest.
 * In prod: Set VITE_SERVER_URL env var to your deployed backend URL.
 */
const SERVER_URL = import.meta.env.VITE_SERVER_URL || window.location.origin;

const socket = io(SERVER_URL, {
  path: '/socket.io',
  transports: ['websocket', 'polling'],
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

export default socket;

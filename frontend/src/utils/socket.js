import { io } from 'socket.io-client'

// Always connect to backend server directly for WebSocket
const BACKEND = 'http://localhost:5000'

export function initSocket(token) {
  const opts = {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  }
  if (token) {
    opts.auth = { token }
  }
  const socket = io(BACKEND, opts)
  
  socket.on('connect', () => {
    console.log('Socket connected:', socket.id)
  })
  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error)
  })
  
  return socket
}

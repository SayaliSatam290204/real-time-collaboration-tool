import React, { createContext, useContext, useEffect, useState } from 'react'
import { initSocket } from '../utils/socket'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const s = initSocket(token)
    setSocket(s)

    return () => {
      if (s) s.disconnect()
    }
  }, [])

  const joinRoom = (roomId) => {
    if (socket) socket.emit('join-room', { roomId })
  }

  const leaveRoom = (roomId) => {
    if (socket) socket.emit('leave-room', { roomId })
  }

  return (
    <SocketContext.Provider value={{ socket, joinRoom, leaveRoom }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)

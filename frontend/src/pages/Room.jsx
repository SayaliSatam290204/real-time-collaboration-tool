import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import { useSocket } from '../context/SocketContext'
import QuillEditor from '../components/Editor/QuillEditor'
import CanvasBoard from '../components/Whiteboard/CanvasBoard'
import '../pages/Pages.css'

export default function Room() {
  const { id } = useParams()
  const { socket, joinRoom, leaveRoom } = useSocket()
  const [room, setRoom] = useState(null)
  const [initialContent, setInitialContent] = useState(null)
  const [collaborators, setCollaborators] = useState([])

  // Fetch room details from database
  useEffect(() => {
    let mounted = true
    api
      .get(`/api/collab/rooms/${id}`)
      .then((res) => {
        if (mounted) {
          const data = res.data.data || res.data
          console.log('Room loaded from DB:', data)
          setRoom(data)
          // Load initial content from database
          if (data.content) {
            setInitialContent(data.content)
            console.log('Initial content loaded:', data.content)
          }
        }
      })
      .catch((err) => console.error('Failed to fetch room:', err))
    return () => (mounted = false)
  }, [id])

  // Join room and listen for socket events
  useEffect(() => {
    if (!socket || !room) return
    
    console.log(`Joining room ${id}`)
    joinRoom(id)

    // Listen for room state from server (includes collaborators and current content)
    const handleRoomState = (data) => {
      console.log('Room state received from server:', data)
      if (data.content) {
        setInitialContent(data.content)
      }
      if (data.users) {
        setCollaborators(data.users)
      }
    }

    // Listen for user joining
    const handleUserJoined = (data) => {
      console.log('User joined room:', data)
      setCollaborators((prev) => [
        ...prev,
        { userId: data.userId, joinedAt: new Date() }
      ])
    }

    // Listen for user leaving
    const handleUserLeft = (data) => {
      console.log('User left room:', data)
      setCollaborators((prev) => prev.filter((u) => u.userId !== data.userId))
    }

    socket.on('room-state', handleRoomState)
    socket.on('user-joined', handleUserJoined)
    socket.on('user-left', handleUserLeft)

    return () => {
      socket.off('room-state', handleRoomState)
      socket.off('user-joined', handleUserJoined)
      socket.off('user-left', handleUserLeft)
      leaveRoom(id)
    }
  }, [socket, id, room, joinRoom, leaveRoom])

  if (!room)
    return (
      <main>
        <div className="loading">Loading room</div>
      </main>
    )

  return (
    <main>
      <div className="room-container">
        <div className="room-header">
          <h1>{room.title || 'Untitled Room'}</h1>
          <div className="room-info">
            <span>Mode: <strong>{room.mode}</strong></span>
            <span style={{ marginLeft: '20px' }}>
              Collaborators: <strong>{collaborators.length}</strong>
            </span>
          </div>
        </div>
        <div className="room-content">
          {room.mode === 'whiteboard' ? (
            <CanvasBoard roomId={id} initialContent={initialContent} />
          ) : (
            <QuillEditor roomId={id} initialContent={initialContent} />
          )}
        </div>
      </div>
    </main>
  )
}

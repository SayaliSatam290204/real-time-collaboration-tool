import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import '../pages/Pages.css'

export default function CreateRoom() {
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState('editor')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setError('You must be logged in to create a room')
      setTimeout(() => navigate('/login'), 2000)
    }
  }, [navigate])

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Authentication required. Please login.')
        navigate('/login')
        return
      }
      
      console.log('Creating room with token:', token)
      const res = await api.post('/api/collab/rooms', { title, mode })
      console.log('Room created:', res.data)
      
      const room = res.data.data || res.data
      const id = room._id || room.id
      
      if (!id) {
        setError('Invalid response from server')
        return
      }
      
      navigate(`/room/${id}`)
    } catch (err) {
      console.error('Failed to create room:', err)
      
      if (err.response?.status === 401) {
        setError('Session expired. Please login again.')
        localStorage.removeItem('token')
        setTimeout(() => navigate('/login'), 2000)
      } else if (err.response?.status === 400) {
        setError(err.response.data?.error || 'Invalid room data')
      } else {
        setError(err.response?.data?.error || err.message || 'Failed to create room')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="form-container">
      <div className="form-wrapper">
        <h1>Create Room</h1>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Room Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter room name"
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value)} disabled={loading}>
              <option value="editor">📝 Text Editor</option>
              <option value="whiteboard">🎨 Whiteboard</option>
            </select>
          </div>
          <button type="submit" className="form-submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Room'}
          </button>
          {error && <div className="form-error">{error}</div>}
        </form>
      </div>
    </main>
  )
}

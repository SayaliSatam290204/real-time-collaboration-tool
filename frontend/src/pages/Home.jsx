import React, { useEffect, useState } from 'react'
import api from '../utils/api'
import { Link } from 'react-router-dom'
import '../pages/Pages.css'

export default function Home() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    api
      .get('/api/collab/rooms')
      .then((res) => {
        if (!mounted) return
        const data = res.data.data || res.data || []
        console.log('Rooms fetched:', data)
        setRooms(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (!mounted) return
        console.error('Failed to fetch rooms:', err.message)
        setError('Failed to load rooms. Please login first.')
      })
      .finally(() => mounted && setLoading(false))
    return () => (mounted = false)
  }, [])

  return (
    <main>
      <h1>Available Rooms</h1>
      <p>
        <Link to="/create" style={{ fontSize: '1.1rem', fontWeight: '600' }}>
          ➕ Create a new room
        </Link>
      </p>
      {error && (
        <div className="form-error" style={{ marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}
      {loading ? (
        <div className="loading">Loading rooms</div>
      ) : rooms.length === 0 ? (
        <div className="empty-state">
          <p>No rooms available yet.</p>
          <Link to="/create">Create one now!</Link>
        </div>
      ) : (
        <ul className="rooms-list">
          {rooms.map((r) => (
            <li key={r._id || r.id}>
              <Link to={`/room/${r._id || r.id}`}>{r.title || 'Untitled Room'}</Link>
              <span>{r.mode}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

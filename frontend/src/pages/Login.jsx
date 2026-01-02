import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import '../pages/Pages.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const { login } = useAuth()

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    
    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }
    
    try {
      console.log('Attempting login with email:', email)
      await login(email, password)
      console.log('Login successful, navigating to home')
      navigate('/')
    } catch (err) {
      console.error('Login failed:', err.message)
      // Handle different error types
      if (err.response?.data?.error) {
        setError(err.response.data.error)
      } else if (err.response?.status === 401) {
        setError('Invalid email or password. Please check and try again.')
      } else if (err.response?.status === 400) {
        setError('Please enter valid email and password')
      } else if (err.message) {
        setError(err.message)
      } else {
        setError('Login failed. Please try again.')
      }
    }
  }

  return (
    <main className="form-container">
      <div className="form-wrapper">
        <h1>Login</h1>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="submit" className="form-submit">
            Login
          </button>
          {error && <div className="form-error">{error}</div>}
        </form>
        <p className="form-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </main>
  )
}

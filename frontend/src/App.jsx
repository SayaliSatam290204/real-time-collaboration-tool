import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SocketProvider } from './context/SocketContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import CreateRoom from './pages/CreateRoom'
import Room from './pages/Room'
import Navbar from './components/Navbar'
import './App.css'

function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/create" element={<CreateRoom />} />
          <Route path="/room/:id" element={<Room />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SocketProvider>
  )
}

export default App

import React, { useEffect, useRef, useState } from 'react'
import { useSocket } from '../../context/SocketContext'
import './CanvasBoard.css'

export default function CanvasBoard({ roomId, initialContent }) {
  const canvasRef = useRef(null)
  const contextRef = useRef(null)
  const drawingRef = useRef(false)
  const { socket } = useSocket()
  const [color, setColor] = useState('#000000')
  const [size, setSize] = useState(2)
  const pathRef = useRef([])

  // Initialize canvas and load initial drawings
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = 1000
    canvas.height = 600

    const context = canvas.getContext('2d')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.lineCap = 'round'
    context.lineJoin = 'round'
    contextRef.current = context

    // Load initial drawings if available
    if (initialContent) {
      console.log('Loading initial canvas content:', initialContent)
      // Handle both old format (array of paths) and new format (object with type)
      const drawData = initialContent.data || initialContent
      
      if (Array.isArray(drawData)) {
        // Old format: array of drawing events
        drawData.forEach((stroke) => {
          if (stroke && stroke.paths) {
            redrawPaths(stroke.paths, stroke.color, stroke.size, context)
          }
        })
      } else if (drawData && drawData.paths) {
        // Single stroke
        redrawPaths(drawData.paths, drawData.color, drawData.size, context)
      }
    }
  }, [initialContent])

  // Redraw paths on the canvas
  const redrawPaths = (paths, pathColor = '#000', pathSize = 2, ctx = contextRef.current) => {
    if (!ctx || !paths) return

    paths.forEach((p) => {
      if (!Array.isArray(p) || p.length === 0) return
      
      ctx.beginPath()
      ctx.moveTo(p[0].x, p[0].y)
      for (let i = 1; i < p.length; i++) {
        ctx.lineTo(p[i].x, p[i].y)
      }
      ctx.strokeStyle = pathColor || '#000'
      ctx.lineWidth = pathSize || 2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    })
  }

  // Handle socket events
  useEffect(() => {
    if (!socket) return

    // Handle remote drawing
    const onRemoteDraw = (payload) => {
      if (payload.roomId !== roomId) return
      const paths = payload.paths || []
      redrawPaths(paths, payload.color, payload.size)
      console.log('Remote draw applied:', paths.length, 'paths')
    }

    socket.on('draw', onRemoteDraw)
    return () => socket.off('draw', onRemoteDraw)
  }, [socket, roomId])

  const drawLine = (fromX, fromY, toX, toY) => {
    const ctx = contextRef.current
    if (!ctx) return

    ctx.beginPath()
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(toX, toY)
    ctx.strokeStyle = color
    ctx.lineWidth = parseInt(size)
    ctx.stroke()
  }

  const pointerDown = (e) => {
    drawingRef.current = true
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    pathRef.current = [{ x, y }]

    // Start drawing
    const ctx = contextRef.current
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const pointerMove = (e) => {
    if (!drawingRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const lastPoint = pathRef.current[pathRef.current.length - 1]
    if (!lastPoint) return

    // Only add point if it moved at least 2 pixels (reduces noise)
    const dx = x - lastPoint.x
    const dy = y - lastPoint.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < 1) return

    pathRef.current.push({ x, y })

    // Draw the line
    const ctx = contextRef.current
    ctx.lineTo(x, y)
    ctx.strokeStyle = color
    ctx.lineWidth = parseInt(size)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
  }

  const pointerUp = () => {
    if (!drawingRef.current) return
    drawingRef.current = false

    const path = pathRef.current
    if (path.length > 1 && socket) {
      console.log('Emitting draw with', path.length, 'points')
      socket.emit('draw', { roomId, paths: [path], color, size: parseInt(size) })
    }
    pathRef.current = []
  }

  const pointerLeave = () => {
    if (drawingRef.current) {
      pointerUp()
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = contextRef.current
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <div className="canvas-container">
      <div className="canvas-toolbar">
        <div className="tool-group">
          <label>Color:</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>
        <div className="tool-group">
          <label>Brush Size:</label>
          <input
            type="range"
            min="1"
            max="20"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          />
          <span style={{ color: 'white', marginLeft: '0.5rem' }}>{size}px</span>
        </div>
        <button className="canvas-button" onClick={clearCanvas}>
          🗑 Clear Canvas
        </button>
      </div>
      <canvas
        ref={canvasRef}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onPointerLeave={pointerLeave}
        style={{ cursor: 'crosshair', display: 'block' }}
      />
      <div className="canvas-info">
        📌 Draw smoothly on the canvas. Changes sync in <strong>real-time</strong> to all users.
      </div>
    </div>
  )
}

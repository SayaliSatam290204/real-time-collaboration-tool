# Complete Data Persistence Guide

## Summary: How Your Data Gets Saved and Loaded

### **The Save Cycle** (What happens when you edit)

```
┌──────────────────┐
│  User Edits Text │
│   or Draws       │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────┐
│ Frontend Socket Event         │
│ socket.emit('edit'/'draw')   │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Backend Receives Event        │
│ Waits 1 second (debounce)    │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ MongoDB Saves Content         │
│ Document.findByIdAndUpdate   │
└──────────┬───────────────────┘
           │
           ▼
     ✅ SAVED!
```

### **The Load Cycle** (What happens when you open a room)

```
┌─────────────────────────────────┐
│ User Navigates to /room/:id     │
└─────────────┬───────────────────┘
              │
              ▼
┌──────────────────────────────────┐
│ Frontend Fetches Room via REST    │
│ GET /api/collab/rooms/:id        │
└────────────┬──────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ Backend Returns Room Data         │
│ Including: content, mode, users  │
└────────────┬──────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ Frontend Loads Content into       │
│ QuillEditor or CanvasBoard       │
└────────────┬──────────────────────┘
             │
             ▼
        ✅ CONTENT VISIBLE!
```

---

## Implementation Details

### Backend: Socket Handler (`handlers.js`)

**What Happens:**
1. User emits 'edit' or 'draw' event
2. Handler received the event
3. Handler **waits 1 second** (debounce)
4. After 1 second with no new edits, **save to database**
5. **Broadcast** change to other users

**Why Debounce:**
- Without debouncing: 100 edits/second = 100 database writes/second ❌ SLOW
- With debouncing: Save once after 1 second = 1 database write ✅ FAST

**Code Example:**
```javascript
socket.on('edit', (data) => {
  const { roomId, html } = data
  
  // Broadcast immediately
  socket.to(roomId).emit('edit', { userId, html })
  
  // Save to database (debounced)
  debounceDocumentSave(roomId, { content: html })
})

// Debounce function
const debounceDocumentSave = (roomId, updateData) => {
  if (saveTimers[roomId]) clearTimeout(saveTimers[roomId])
  saveTimers[roomId] = setTimeout(async () => {
    await Document.findByIdAndUpdate(roomId, updateData)
  }, 1000) // Wait 1 second
}
```

### Frontend: Room Page (`Room.jsx`)

**What Happens:**
1. **Fetch** room from REST API
2. Store content in state
3. **Join room** via socket
4. Listen for 'room-state' event
5. **Pass content to editors**

**Code Example:**
```javascript
// 1. Fetch room
const [initialContent, setInitialContent] = useState(null)
useEffect(() => {
  api.get(`/api/collab/rooms/${id}`)
    .then(res => {
      setRoom(res.data.data)
      setInitialContent(res.data.data.content) // ✅ Store content
    })
}, [id])

// 2. Listen for room-state
useEffect(() => {
  socket.on('room-state', (data) => {
    setInitialContent(data.content) // ✅ Update if server sends
  })
}, [socket])

// 3. Pass to editors
<QuillEditor initialContent={initialContent} />
```

### Frontend: Text Editor (`QuillEditor.jsx`)

**What Happens:**
1. **Receive** initialContent prop
2. **Load** into Quill editor
3. **Emit** on every change
4. **Listen** for remote edits

**Code Example:**
```javascript
export default function QuillEditor({ roomId, initialContent }) {
  const [value, setValue] = useState('')
  
  // ✅ Load initial content
  useEffect(() => {
    if (initialContent) {
      setValue(initialContent) // Show saved content
    }
  }, [initialContent])
  
  // ✅ Emit on change
  const onChange = (content) => {
    setValue(content)
    socket.emit('edit', { roomId, html: content })
  }
  
  // ✅ Listen for remote edits
  useEffect(() => {
    socket.on('edit', (payload) => {
      setValue(payload.html) // Update from other user
    })
  }, [socket])
}
```

### Frontend: Whiteboard (`CanvasBoard.jsx`)

**What Happens:**
1. **Receive** initialContent prop (previous drawings)
2. **Redraw** all strokes from previous session
3. **Emit** on every stroke completion
4. **Listen** for remote drawings

**Code Example:**
```javascript
export default function CanvasBoard({ roomId, initialContent }) {
  // ✅ Redraw initial content
  useEffect(() => {
    if (initialContent) {
      const drawData = initialContent.data || initialContent
      if (Array.isArray(drawData)) {
        drawData.forEach(stroke => {
          redrawPaths(stroke.paths, stroke.color, stroke.size)
        })
      }
    }
  }, [initialContent])
  
  // ✅ Emit on stroke complete
  const pointerUp = () => {
    socket.emit('draw', { 
      roomId, 
      paths: [pathRef.current], 
      color, 
      size 
    })
  }
  
  // ✅ Listen for remote drawings
  useEffect(() => {
    socket.on('draw', (payload) => {
      redrawPaths(payload.paths, payload.color, payload.size)
    })
  }, [socket])
}
```

---

## Real-World Examples

### Example 1: Saving Text
```
TIME 0:00 - User opens editor, sees blank page
TIME 0:05 - User types "Hello"
TIME 0:06 - Emit: socket.emit('edit', {html: "Hello"})
TIME 0:07 - Broadcast to other users
TIME 1:06 - 1 second passed, save to MongoDB ✅
TIME 0:08 - User types "Hello World"
TIME 0:09 - Emit: socket.emit('edit', {html: "Hello World"})
TIME 1:06 - Timer restarted, wait another 1 second
TIME 1:09 - 1 second passed, save "Hello World" to MongoDB ✅
TIME 10:00 - User refreshes page
TIME 10:05 - Page loads, fetches from MongoDB
TIME 10:10 - "Hello World" displays in editor ✅
```

### Example 2: Multi-User Whiteboard
```
TIME 0:00 - User A opens whiteboard
TIME 0:05 - User B opens same whiteboard
TIME 0:10 - User A starts drawing a circle
TIME 0:15 - User A completes stroke
TIME 0:16 - Emit: socket.emit('draw', {paths: [...], color: red})
TIME 0:17 - User B sees circle appear INSTANTLY ✅ (real-time)
TIME 1:16 - 1 second passed, circle saved to MongoDB ✅
TIME 0:20 - User B refreshes browser
TIME 0:25 - Page loads, fetches from MongoDB
TIME 0:30 - Circle still visible (from saved data) ✅
```

---

## Data Format Reference

### Text Editor Content
```javascript
// Saved in MongoDB.Document.content
content: "<h1>My Title</h1><p>Paragraph with <strong>bold</strong> text</p>"

// Emitted by frontend
socket.emit('edit', {
  roomId: "123abc...",
  html: "<h1>My Title</h1><p>Paragraph with <strong>bold</strong> text</p>"
})

// Received by other users
socket.on('edit', (payload) => {
  // payload = {
  //   userId: "456def...",
  //   html: "<h1>My Title</h1>...",
  //   timestamp: Date
  // }
})
```

### Whiteboard Content
```javascript
// Saved in MongoDB.Document.content
content: {
  type: 'whiteboard',
  data: {
    paths: [
      [{x: 10, y: 20}, {x: 15, y: 25}, {x: 20, y: 30}],  // stroke 1
      [{x: 100, y: 100}, {x: 150, y: 150}]                 // stroke 2
    ],
    color: '#ff0000',
    size: 3,
    timestamp: Date
  }
}

// Emitted by frontend
socket.emit('draw', {
  roomId: "123abc...",
  paths: [[{x: 10, y: 20}, {x: 15, y: 25}]],
  color: '#ff0000',
  size: 3
})

// Received by other users
socket.on('draw', (payload) => {
  // payload = {
  //   userId: "456def...",
  //   paths: [[{x: 10, y: 20}, {x: 15, y: 25}]],
  //   color: '#ff0000',
  //   size: 3,
  //   timestamp: Date
  // }
})
```

---

## Timing Reference

| Event | Time | Notes |
|-------|------|-------|
| User types/draws | T+0 | Happens immediately |
| Frontend emits | T+0 | Sent via socket immediately |
| Other users receive | T+0.1-0.5s | Via Socket.IO, very fast |
| Backend receives | T+0.1-0.5s | Through socket connection |
| Backend debounce starts | T+0.1-0.5s | Timer starts waiting |
| Next edit resets timer | If T < +1s | Debounce restarts |
| Database save happens | T+1.0s (min) | After 1 second of inactivity |
| Next user joins, loads | ??? | Fetches from database immediately |

---

## Common Scenarios

### Scenario 1: User Types Fast
```
T+0.00 - Type "H" → Emit → Wait for database
T+0.10 - Type "e" → Emit → Wait for database (timer restarts)
T+0.20 - Type "l" → Emit → Wait for database (timer restarts)
T+0.30 - Type "l" → Emit → Wait for database (timer restarts)
T+0.40 - Type "o" → Emit → Wait for database (timer restarts)
T+0.50 - Stop typing
T+1.50 - 1 second passed → Save "Hello" to database ✅
```
Result: 5 edits, but only 1 database save! ✅ Efficient

### Scenario 2: User Types Slowly
```
T+0.00 - Type "H" → Emit → Wait for database
T+1.10 - Type "i" → Save "H" at T+1.00 ✅ → Emit → Wait
T+2.20 - Type "!" → Save "Hi" at T+2.10 ✅ → Emit → Wait
T+3.30 - Stop → Save "Hi!" at T+3.20 ✅
```
Result: 3 edits, 3 database saves (slow typing = more saves)

### Scenario 3: Multiple Users Edit
```
User A:
T+0.10 - Edit "Hello"
T+0.20 - Broadcast to User B ✅ (instant)
T+1.10 - Save to database ✅

User B (same time):
T+0.15 - Edit "World" (different content)
T+0.25 - Broadcast to User A ✅ (instant)
T+1.15 - Save to database ✅

Both see each other's changes instantly and data persists!
```

---

## Debugging Checklist

### ✅ Content Not Saving?
1. Check backend console: "Document [id] saved to database"
2. Check browser console: "Emitting edit/draw event"
3. Verify MongoDB is running
4. Check `/socket/handlers.js` for errors

### ✅ Content Not Loading?
1. Check Network tab: GET /api/collab/rooms/:id returns content
2. Check component received initialContent prop
3. Check QuillEditor/CanvasBoard useEffect logs
4. Verify room exists in MongoDB

### ✅ Real-Time Changes Not Showing?
1. Check Socket.IO connected: `console.log(socket)`
2. Check room-state received: `socket.on('room-state', ...)`
3. Check broadcast working: Other users see changes
4. Check network for socket errors

---

## Summary Table

| Action | What Happens | When | Where |
|--------|--------------|------|-------|
| **User types** | Text sent to socket | Immediately | Frontend |
| **Socket emit** | Broadcast to others | <0.5s | Backend |
| **Others receive** | Content updates | <0.5s | Other users' browsers |
| **Database save** | MongoDB updated | 1+ seconds | Backend |
| **User refreshes** | Fetch from database | Immediately | Frontend |
| **Content loads** | Display in editor | <1s | Frontend |

---

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                     USER SESSIONS                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   User A     │  │   User B     │  │   User C     │      │
│  │  (Browser)   │  │  (Browser)   │  │  (Browser)   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼──────────────┘
          │                  │                  │
          │ Socket.IO (WebSocket)              │
          │                  │                  │
          └──────────┬───────┴───────────────────┘
                     │
          ┌──────────▼──────────┐
          │  Express + Socket.IO │
          │   (Backend Server)   │
          └──────────┬───────────┘
                     │
          ┌──────────▼──────────┐
          │  MongoDB Database    │
          │  (Persistent Store)  │
          └─────────────────────┘

FLOW:
User edits → Socket.emit → Backend (broadcast to others) → MongoDB (save)
                ↑                                              │
                └──────────────────────── Load on page join ──┘
```

---

## You Now Know...

✅ How text editor changes are saved (debounce + socket emit)
✅ How whiteboard drawings are saved (stroke data + socket emit)
✅ How content is loaded when users join (REST API + socket room-state)
✅ How real-time collaboration works (WebSocket broadcasting)
✅ Why debouncing is important (efficiency and preventing slowness)
✅ The complete save/load lifecycle

**Next Steps:**
1. Run the application
2. Test creating rooms with both modes
3. Edit content and refresh to verify persistence
4. Open same room in 2 browsers to see real-time sync

Happy collaborating! 🎉

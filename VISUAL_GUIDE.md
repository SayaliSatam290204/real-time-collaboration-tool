# Visual Guide: Data Persistence

## The Complete Picture

### Step 1: User Edits Something
```
┌─────────────────────────────────┐
│  TEXT EDITOR                    │
│  [████████████████████]         │
│  "Hello World"                  │
│  (User typing)                  │
└────────────┬────────────────────┘
             │ onChange event
             ▼
┌─────────────────────────────────┐
│  React State Updated            │
│  value = "Hello World"          │
└────────────┬────────────────────┘
             │ socket.emit()
             ▼
        ┌────────────┐
        │  WebSocket │
        │   (Socket) │
        └─────┬──────┘
              │
    ┌─────────┴──────────┐
    │ To Backend         │ To Other Users
    │ (1. Save)          │ (2. Real-Time)
    ▼                    ▼
Backend ←──────────── Other User's Browser
Handler              Updates display
```

---

### Step 2: Backend Saves to Database
```
┌─────────────────────────────────────────────────────┐
│ BACKEND (Express + Socket.IO)                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  socket.on('edit', (data) => {                      │
│    ┌──────────────────────────────────────┐        │
│    │ 1. Broadcast to other users          │        │
│    │    socket.to(roomId).emit('edit')    │        │
│    │ ✅ Other users see change instantly  │        │
│    └──────────────────────────────────────┘        │
│                                                     │
│    ┌──────────────────────────────────────┐        │
│    │ 2. Schedule save to database         │        │
│    │    debounceDocumentSave(roomId, {   │        │
│    │      content: html                   │        │
│    │    })                                │        │
│    │ ⏱️ Wait 1 second...                   │        │
│    │ ⏱️ No new edits? → Save to MongoDB   │        │
│    │ ✅ Data persisted!                   │        │
│    └──────────────────────────────────────┘        │
│  })                                                 │
│                                                     │
└─────────────────────────────────────────────────────┘
              │                    │
              ▼                    ▼
         MONGODB              Other Users
        (Storage)           (Real-Time)
```

---

### Step 3: Loading Data
```
┌─────────────────────────────┐
│  User Refreshes Page        │
│  or Opens Room              │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  Room.jsx (Component)           │
│  GET /api/collab/rooms/:id      │
└────────────┬────────────────────┘
             │
             ▼
        ┌────────────┐
        │   Backend  │ (REST API)
        │  Queries   │
        │  MongoDB   │
        └─────┬──────┘
              │
              ▼
┌─────────────────────────────────┐
│  MongoDB                        │
│  {                              │
│    _id: "room-123",             │
│    title: "My Room",            │
│    content: "<h1>Saved</h1>",   │
│    mode: "editor",              │
│    lastModified: Date           │
│  }                              │
└────────────┬────────────────────┘
             │ Response with content
             ▼
┌─────────────────────────────────┐
│  Frontend                       │
│  setInitialContent(html)        │
└────────────┬────────────────────┘
             │ Pass as prop
             ▼
┌─────────────────────────────────┐
│  QuillEditor                    │
│  useEffect(() => {              │
│    setValue(initialContent)     │
│  })                             │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  ✅ Content Displays!           │
│  User sees previous work        │
└─────────────────────────────────┘
```

---

## Timeline Example: User Types & Refreshes

```
TIMELINE:
═════════════════════════════════════════════════════════

T+0:00s  
    User opens room
    ↓ Fetch room data
    Room.jsx loads content from MongoDB
    Editor displays saved text: "Hello"

T+0:05s
    User continues typing: "Hello World"
    onChange → socket.emit('edit')
    ↓
    Other users see "Hello World" instantly
    Backend starts debounce timer

T+0:10s
    User types: "Hello World!" 
    onChange → socket.emit('edit')
    ↓
    Debounce timer RESTARTS (was waiting for 1 sec)

T+0:15s
    User STOPS typing
    Debounce timer continues counting down

T+1:15s
    1 second passed since last edit ✅
    Backend calls Database.save()
    MongoDB now contains: "Hello World!"
    ↓
    Transaction complete ✅

T+5:00s
    User refreshes page (F5)
    ↓
    Room.jsx fetches from MongoDB
    Returns: { content: "Hello World!" }
    ↓
    QuillEditor displays: "Hello World!" ✅
    User sees previous work!

═════════════════════════════════════════════════════════
```

---

## Real-Time Multi-User: Timeline

```
BROWSER 1 (User A)          BROWSER 2 (User B)
═════════════════════════════════════════════════════════

T+0:00s
Room open                   Room open
Collab count: 1             Collab count: 2 ✅
                            (sees User A joined)

T+0:05s
Type: "Hello"               
socket.emit('edit')         
↓ broadcasts to B           Receives 'edit'
                            Text appears: "Hello" ✅

T+0:10s
Type: " World"
socket.emit('edit')
↓ broadcasts to B           Already typing
                            Gets: " World" added ✅

T+0:20s
Stop typing                 Type: " from B"
Debounce starts             socket.emit('edit')
                            ↓ broadcasts to A
                            Sees: " from B" ✅

T+1:20s
Save "Hello World"          Stop typing
to MongoDB ✅               Debounce starts

T+2:20s
                            Save "Hello World from B"
                            to MongoDB ✅

T+5:00s
User A refreshes
↓ Fetch from MongoDB
Display: "Hello World from B" ✅

═════════════════════════════════════════════════════════
```

---

## Data Structure Visualization

### Text Editor

```
MongoDB Collection: documents
├─ _id: ObjectId("507f1f77bcf86cd799439011")
├─ title: "Meeting Notes"
├─ mode: "editor"
├─ ownerId: ObjectId("507f1f77bcf86cd799439012")
├─ content: "<h1>Meeting Notes</h1>
│            <p>Discussed Q1 goals</p>
│            <ul><li>Goal 1</li></ul>"
├─ lastModified: ISODate("2024-01-15T10:30:00Z")
├─ collaborators: [
│  │ { userId: ObjectId(...), joinedAt: ISODate(...) },
│  │ { userId: ObjectId(...), joinedAt: ISODate(...) }
│  ]
└─ createdAt: ISODate("2024-01-15T09:00:00Z")
```

### Whiteboard

```
MongoDB Collection: documents
├─ _id: ObjectId("507f1f77bcf86cd799439013")
├─ title: "Design Sketch"
├─ mode: "whiteboard"
├─ ownerId: ObjectId("507f1f77bcf86cd799439012")
├─ content: {
│  ├─ type: "whiteboard"
│  └─ data: {
│     ├─ paths: [
│     │  [  // Stroke 1 (red circle)
│     │    { x: 100, y: 100 },
│     │    { x: 110, y: 90 },
│     │    { x: 120, y: 100 },
│     │    ...
│     │  ],
│     │  [  // Stroke 2 (blue line)
│     │    { x: 200, y: 200 },
│     │    { x: 250, y: 250 },
│     │    ...
│     │  ]
│     │ ]
│     ├─ color: "#ff0000"
│     ├─ size: 3
│     └─ timestamp: ISODate("2024-01-15T10:30:00Z")
│  }
├─ lastModified: ISODate("2024-01-15T10:30:00Z")
└─ collaborators: [...]
```

---

## State Flow in React Components

### Room Component
```
Room.jsx
│
├─ State:
│  ├─ room: { title, mode, content, ... }
│  ├─ initialContent: "<h1>Saved text</h1>"
│  ├─ collaborators: [{ userId, joinedAt }, ...]
│  └─ loading: boolean
│
├─ Effects:
│  ├─ Fetch room on mount
│  │  └─ GET /api/collab/rooms/:id
│  │     └─ Set initialContent from response
│  │
│  └─ Listen for socket events
│     ├─ 'room-state' → Update collaborators
│     ├─ 'user-joined' → Add to list
│     └─ 'user-left' → Remove from list
│
└─ Renders:
   └─ Pass initialContent to:
      ├─ QuillEditor (for editor mode)
      └─ CanvasBoard (for whiteboard mode)
```

### QuillEditor Component
```
QuillEditor.jsx
│
├─ Props:
│  ├─ roomId: "room-123"
│  └─ initialContent: "<h1>Saved text</h1>"
│
├─ State:
│  └─ value: "<h1>Current text</h1>"
│
├─ Effects:
│  ├─ Load initial content
│  │  └─ useEffect(() => {
│  │      if (initialContent) setValue(initialContent)
│  │    }, [initialContent])
│  │
│  └─ Listen for remote edits
│     └─ socket.on('edit', (payload) => {
│          setValue(payload.html)
│        })
│
└─ Change Handler:
   └─ onChange = (content) => {
      ├─ setValue(content)
      └─ socket.emit('edit', { roomId, html: content })
   }
```

### CanvasBoard Component
```
CanvasBoard.jsx
│
├─ Props:
│  ├─ roomId: "room-123"
│  └─ initialContent: { type, data: { paths, color, size } }
│
├─ State:
│  ├─ color: "#000000"
│  ├─ size: 2
│  └─ pathRef: [{x, y}, ...]
│
├─ Effects:
│  ├─ Initialize canvas and redraw paths
│  │  └─ useEffect(() => {
│  │      if (initialContent) redrawPaths(...)
│  │    }, [initialContent])
│  │
│  └─ Listen for remote drawings
│     └─ socket.on('draw', (payload) => {
│          redrawPaths(payload.paths, ...)
│        })
│
└─ Pointer Handlers:
   ├─ pointerDown: Start path
   ├─ pointerMove: Draw line
   └─ pointerUp: 
      └─ socket.emit('draw', { roomId, paths, color, size })
```

---

## Network Request/Response Examples

### Request 1: Fetch Room Data
```
GET /api/collab/rooms/507f1f77bcf86cd799439011
Authorization: Bearer eyJhbGc...

Response:
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "My Meeting",
  "mode": "editor",
  "content": "<h1>Meeting Notes</h1><p>Discussed goals</p>",
  "lastModified": "2024-01-15T10:30:00Z",
  "collaborators": [
    { "userId": "507f...", "joinedAt": "2024-01-15T10:00:00Z" }
  ]
}
```

### WebSocket Event 1: Join Room
```
Client sends:
socket.emit('join-room', { roomId: '507f...' })

Server responds:
socket.emit('room-state', {
  content: "<h1>Meeting Notes</h1><p>...</p>",
  mode: "editor",
  title: "My Meeting",
  users: [
    { userId: "507f...", joinedAt: "2024-01-15T10:00:00Z" },
    { userId: "508f...", joinedAt: "2024-01-15T10:05:00Z" }
  ]
})
```

### WebSocket Event 2: Edit Event
```
User A sends:
socket.emit('edit', {
  roomId: '507f...',
  html: '<h1>Updated Meeting Notes</h1><p>...</p>'
})

Server broadcasts to others:
socket.to(roomId).emit('edit', {
  userId: '507f...',
  html: '<h1>Updated Meeting Notes</h1><p>...</p>',
  timestamp: "2024-01-15T10:35:00Z"
})

Server saves (debounced):
Database.save({
  content: '<h1>Updated Meeting Notes</h1><p>...</p>',
  lastModified: "2024-01-15T10:35:00Z"
})
```

---

## Summary: What Happens When

| When | What Happens |
|------|--------------|
| User types | React onChange → socket.emit → broadcast (instant) |
| 1 second passes | Debounce → Database save |
| User refreshes | Fetch REST API → Load content → Display |
| User opens room | Same as refresh |
| Other user watching | Receives socket event → Update display (instant) |
| User leaves room | Disconnect event → Remove from collaborators |
| New user joins | Join event → Send room-state → Load content |

---

## One More Thing: Debouncing Explained

```
WITHOUT DEBOUNCING:
┌────────────────────────────────────────────────────┐
│ User types: H-e-l-l-o                             │
│ ┌──┬──┬──┬──┬──┐                                   │
│ │H │e │l │l │o │ (5 characters)                   │
│ ├──┼──┼──┼──┼──┤                                   │
│ │DB save │DB save │DB save │DB save │DB save │   │ 5 DATABASE WRITES!
│ └──┴──┴──┴──┴──┘                                   │
└────────────────────────────────────────────────────┘
                    SLOW ❌

WITH DEBOUNCING (1 second):
┌────────────────────────────────────────────────────┐
│ User types: H-e-l-l-o ... [pause 1 second]        │
│ ┌──┬──┬──┬──┬──┐                                   │
│ │H │e │l │l │o │ (5 characters)                   │
│ ├──┼──┼──┼──┼──┴─────────┐                        │
│ │ Timer restarts         │ (waits)                 │
│ └─────────────────────────┤                        │
│                           ▼                        │
│                    │DB save│ (1 database write!)  │
│                           ✅                       │
└────────────────────────────────────────────────────┘
                    FAST ✅

Result: 5 edits → 1 database save (80% reduction!)
```

---

## Complete End-to-End Flow

```
START: User opens collaboration room
│
├─ FRONTEND LOADS
│  ├─ Navigate to /room/:id
│  ├─ Room.jsx mounts
│  ├─ Fetch GET /api/collab/rooms/:id
│  └─ Receive: { content: "...", mode: "...", collaborators: [...] }
│
├─ SET INITIAL STATE
│  ├─ setRoom(data)
│  ├─ setInitialContent(data.content)
│  └─ setCollaborators(data.collaborators)
│
├─ ESTABLISH SOCKET CONNECTION
│  ├─ Call joinRoom(roomId)
│  ├─ socket.emit('join-room', roomId)
│  └─ Receive: socket.on('room-state', data)
│
├─ RENDER EDITORS
│  ├─ If mode === 'editor':
│  │  └─ <QuillEditor initialContent={initialContent} />
│  └─ If mode === 'whiteboard':
│     └─ <CanvasBoard initialContent={initialContent} />
│
├─ EDITORS LOAD CONTENT
│  ├─ QuillEditor: setValue(initialContent) → Quill displays HTML
│  └─ CanvasBoard: redrawPaths(paths) → Canvas redrawn
│
├─ USER SEES PREVIOUS WORK ✅
│  └─ Content loaded and displayed
│
└─ READY FOR COLLABORATION
   ├─ User can edit/draw
   ├─ Changes broadcast in real-time
   ├─ Changes debounced and saved to database
   └─ Other users see updates instantly

WHEN USER EDITS:
│
├─ USER ACTION (types/draws)
│  └─ onChange triggered
│
├─ EMIT SOCKET EVENT
│  ├─ socket.emit('edit'/'draw', {roomId, content})
│  ├─ Broadcasting happens immediately
│  └─ Other users receive in <500ms
│
├─ DEBOUNCE TO DATABASE
│  ├─ Start 1 second timer
│  ├─ If more edits: restart timer
│  ├─ If no more edits: save to MongoDB ✅
│  └─ Data persisted!
│
└─ CYCLE REPEATS

WHEN USER REFRESHES:
│
├─ REPEAT: START (Fetch from database)
│  └─ Content reloaded immediately ✅
│
└─ USER SEES PREVIOUS WORK AGAIN
```

---

**That's the complete data persistence system!** 🎉

Every keystroke, every stroke, every interaction is:
- **Broadcast instantly** to other users (Real-time)
- **Saved automatically** after 1 second (Persistent)
- **Loaded on rejoin** from database (Reliable)


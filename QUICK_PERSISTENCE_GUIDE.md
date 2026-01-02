# Quick Start: Data Persistence in Real-Time Collaboration Tool

## The Complete Save/Load Cycle

### 📝 How Your Content Gets Saved

When you **type in the text editor** or **draw on the whiteboard**:

1. **Frontend emits socket event**
   - Text editor: `socket.emit('edit', { roomId, html: '<your content>' })`
   - Whiteboard: `socket.emit('draw', { roomId, paths: [{x,y}, ...], color, size })`

2. **Backend receives and debounces**
   - Waits 1 second to see if user is still typing/drawing
   - If user stops, saves to MongoDB

3. **MongoDB stores the content**
   - Document.content = your text/drawing
   - Document.lastModified = current date/time

### 🔄 How Your Content Gets Loaded

When you **refresh the page** or **open the room again**:

1. **Frontend fetches room from REST API**
   ```
   GET /api/collab/rooms/:roomId
   ```

2. **Backend returns full room data with content**
   ```json
   {
     _id: "123...",
     title: "My Room",
     mode: "editor",
     content: "<h1>Your saved text</h1>",
     lastModified: "2024-01-15T10:30:00Z"
   }
   ```

3. **Frontend loads content into editors**
   - Text editor: Sets HTML in Quill
   - Whiteboard: Redraws all strokes

### 👥 Real-Time Collaboration

When **User A edits** while **User B is watching**:

1. User A types → Frontend emits 'edit' event
2. Backend broadcasts to User B via Socket.IO
3. User B's editor updates **instantly** (no refresh needed!)
4. Backend saves to database for future sessions

## Testing It Out

### Test 1: Type & Refresh
```
1. Create "Editor Test" room
2. Type: "Hello World"
3. Press F5 to refresh
4. ✅ Text should still be there
```

### Test 2: Draw & Refresh
```
1. Create "Whiteboard Test" room
2. Draw a circle with blue color
3. Press F5 to refresh
4. ✅ Circle should still be there
```

### Test 3: Multi-User Real-Time
```
1. Create "Collab Test" room
2. Open in Window A (browser tab 1)
3. Open same room in Window B (browser tab 2)
4. Type in Window A
5. ✅ Text appears in Window B instantly
6. Refresh Window A
7. ✅ Text still there (loaded from database)
```

## Key Concepts

### Debouncing
- Saves happen **1 second** after you stop typing/drawing
- Prevents saving every single keystroke (too much load)
- You don't notice the delay - feels instant

### Socket.IO Real-Time
- Changes broadcast to other users **immediately**
- Uses WebSocket (fast, bidirectional)
- Fallback to polling if WebSocket unavailable

### MongoDB Persistence
- Each room is a "Document" in MongoDB
- `content` field stores text (HTML) or drawing (paths)
- `lastModified` tracks when last change was saved

## What Gets Saved?

### Text Editor
- **What**: HTML formatted text (with bold, italic, lists, etc.)
- **How Often**: Every 1 second of keyboard inactivity
- **Where**: Document.content

### Whiteboard
- **What**: Drawing strokes (paths with x,y coords, color, size)
- **How Often**: Every 1 second of drawing inactivity
- **Where**: Document.content (as JSON object)

## Common Questions

**Q: Is my data safe?**
A: Yes! Content is saved in MongoDB immediately after you finish typing/drawing. Even if browser crashes, data is safe.

**Q: Can I lose data?**
A: Only if MongoDB server goes down. In normal operation, data is immediately persisted.

**Q: How does real-time sync work?**
A: Socket.IO maintains a WebSocket connection. When you change content, it's broadcast to all users in real-time, then saved to database.

**Q: Why 1 second delay?**
A: Debouncing prevents the system from trying to save hundreds of times per second. Users don't notice this short delay.

**Q: Can multiple users edit the same content?**
A: Yes! Changes are broadcast in real-time and merged at the database level (last write wins for simplicity).

## Files Involved

### Backend
- `/backend/src/socket/handlers.js` - Receives edit/draw events, debounces, saves
- `/backend/src/models/Document.js` - MongoDB schema for rooms

### Frontend
- `/frontend/src/pages/Room.jsx` - Fetches initial content, listens for socket events
- `/frontend/src/components/Editor/QuillEditor.jsx` - Loads and saves text
- `/frontend/src/components/Whiteboard/CanvasBoard.jsx` - Loads and saves drawings

## Debug Commands

### Check Backend Logs
In terminal where backend is running, look for:
```
Document 123abc... saved to database
Emitting edit event for room: 123abc...
```

### Check Frontend Logs
Open DevTools (F12) → Console, look for:
```
Token attached to request: POST /api/collab/rooms
Room loaded from DB: { title: "...", content: "..." }
Emitting edit event for room: 123abc...
Received room-state: { content: "...", users: [...] }
```

### Verify MongoDB
Use MongoDB Compass to see:
1. Database: `collab-tool`
2. Collection: `documents`
3. Check Document.content field for your data


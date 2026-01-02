# Data Persistence Guide

## Overview
The real-time collaboration tool saves text editor and whiteboard data to MongoDB automatically. When users join a room, they see all previously saved content.

## How Data is Saved

### 1. **Text Editor (Quill)**
- **When**: Every time a user types or formats text
- **What**: HTML content is captured
- **How**:
  ```javascript
  socket.emit('edit', { roomId, html: content })
  ```
- **Backend Processing**: 
  - Socket handler receives 'edit' event
  - Debounces for 1 second (waits for typing to pause)
  - Saves to MongoDB: `Document.findByIdAndUpdate(roomId, { content: html, lastModified: new Date() })`

### 2. **Whiteboard Drawing**
- **When**: Every time a user finishes a stroke (releases mouse/pointer)
- **What**: Drawing path (array of x,y coordinates) with color and size
- **How**:
  ```javascript
  socket.emit('draw', { roomId, paths: [path], color, size })
  ```
- **Backend Processing**:
  - Socket handler receives 'draw' event
  - Debounces for 1 second
  - Saves to MongoDB: `Document.findByIdAndUpdate(roomId, { content: { type: 'whiteboard', data: { paths, color, size, timestamp } } })`

## How Data is Loaded

### When User Opens a Room:
1. **Frontend** fetches room from database:
   ```javascript
   GET /api/collab/rooms/:roomId
   ```
2. **Backend** returns room with `content` field from MongoDB
3. **Frontend** stores content in `initialContent` state
4. **Frontend** emits `join-room` socket event
5. **Backend** responds with `room-state` event containing current content
6. **Frontend** passes `initialContent` to editors:
   - **Text Editor**: Loads HTML content into Quill
   - **Whiteboard**: Redraws all previous strokes

## Data Flow Diagram

```
User Types/Draws
    ↓
Frontend emits socket event (edit/draw)
    ↓
Backend receives socket event
    ↓
Backend debounces for 1 second
    ↓
Backend saves to MongoDB
    ↓
User refreshes page / joins room again
    ↓
Frontend fetches room data from REST API
    ↓
Frontend loads content into editors
    ↓
User sees previous content
```

## Database Schema

### Document Model (MongoDB)
```javascript
{
  _id: ObjectId,
  title: String,
  mode: String ('editor' or 'whiteboard'),
  ownerId: ObjectId,
  collaborators: [
    {
      userId: ObjectId,
      joinedAt: Date
    }
  ],
  content: String or Object, // HTML for editor, { type, data } for whiteboard
  version: Number,
  lastModified: Date,
  createdAt: Date
}
```

## Testing Data Persistence

### Step 1: Create a Room
1. Go to home page
2. Click "Create a new room"
3. Enter title: "Test Room"
4. Choose mode: "editor" or "whiteboard"
5. Click "Create"

### Step 2: Add Content
- **For Text Editor**: Type some text with formatting (bold, italic, etc.)
- **For Whiteboard**: Draw some shapes or lines with different colors

### Step 3: Verify Saved
- Check browser console (F12) for logs:
  - "Document [roomId] saved to database" (backend)
  - "Emitting edit/draw event" (frontend)

### Step 4: Reload and Verify
1. Refresh the page (F5)
2. Navigate back to the room
3. **Content should appear immediately**

### Step 5: Test Multi-User (Optional)
1. Open the same room in a second browser window
2. Edit content in first window
3. **Content appears instantly in second window** (Socket.IO real-time)
4. Refresh second window
5. **Content still there** (loaded from database)

## Key Features

### ✅ Real-Time Sync
- Socket.IO broadcasts changes instantly to all users in the room
- No page refresh needed to see others' changes

### ✅ Data Persistence
- Content is debounced and saved every 1 second of inactivity
- Survives page refresh, browser close, etc.
- Each room has complete history

### ✅ Collaborative
- Multiple users can edit same room simultaneously
- All see each other's changes in real-time
- Database is source of truth for resuming later

### ✅ Efficient
- Debouncing prevents database write storms
- Only saves when user pauses for 1 second
- Reduces server load and database writes

## Troubleshooting

### Content Not Showing After Refresh
1. Check backend is running (port 5000)
2. Check MongoDB is running and connected
3. Check browser console for errors
4. Verify room ID in URL matches room in database

### Content Not Syncing to Other Users
1. Check Socket.IO connection: `console.log(socket)`
2. Check room join: verify "User {id} joined room {id}" in backend logs
3. Check socket event emission: verify logs in frontend

### Content Not Saving
1. Check backend `/socket/handlers.js` - debounce timer may not be firing
2. Check MongoDB connection: `console.log(saveTimers)` in backend
3. Verify Document model is correct in `/models/Document.js`

## Architecture Summary

- **Frontend**: React components with Socket.IO and localStorage for auth
- **Backend**: Express server with Socket.IO handlers and MongoDB persistence
- **Communication**: REST API for initial data, WebSocket for real-time updates
- **Storage**: MongoDB Document collection with content field
- **Optimization**: Debounced saves to reduce database load


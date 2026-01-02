# Copilot Instructions for Real-Time Collaboration Tool

## Project Overview
A full-stack real-time collaboration platform supporting both **text editing** (Quill) and **whiteboard drawing** modes. Users create/join rooms, authenticate via JWT, and see live updates via WebSocket. Built with Node.js/Express backend and React/Vite frontend.

## Architecture

### Backend Directory Structure
- **`backend/src/config/db.js`** – MongoDB connection initialization
- **`backend/src/models/Document.js`** – Room/document schema with content, version, collaborators
- **`backend/src/controllers/`**
  - `authController.js` – Register/login (hash passwords with bcryptjs, issue JWT)
  - `collabController.js` – Create/fetch/update rooms; permission checks
- **`backend/src/routes/`**
  - `auth.js` – `POST /auth/register`, `POST /auth/login`
  - `collab.js` – `POST /rooms`, `GET /rooms/:id`, `PUT /rooms/:id` (auth required)
- **`backend/src/middleware/auth.js`** – JWT verification; attach userId to req
- **`backend/src/socket/handlers.js`** – WebSocket events:
  - `join-room` → broadcast user joined
  - `edit` → broadcast text/canvas changes
  - `cursor` → broadcast cursor position
  - `disconnect` → cleanup
- **`backend/server.js`** – Express + Socket.io setup with CORS; listen on PORT (default 5000)

### Frontend Directory Structure
- **`frontend/src/pages/`**
  - `Home.jsx` – Landing page, list rooms
  - `Login.jsx` – Login/register form
  - `CreateRoom.jsx` – New room setup (choose Editor or Whiteboard mode)
- **`frontend/src/components/`**
  - `Navbar.jsx` – Logo, user info, logout button
  - `Room/Room.jsx` – Main room container; render Editor OR Whiteboard
  - `Editor/QuillEditor.jsx` – Rich text editor with real-time updates
  - `Editor/Toolbar.jsx` – Format buttons (bold, italic, etc.)
  - `Whiteboard/CanvasBoard.jsx` – Canvas element for drawing
  - `Whiteboard/DrawingTools.jsx` – Brush, eraser, color picker
- **`frontend/src/context/SocketContext.jsx`** – Provide socket instance to components
- **`frontend/src/hooks/`**
  - `useAuth.js` – Check auth status, handle login/logout
  - `useSocket.js` – Access socket + room state
- **`frontend/src/utils/`**
  - `socket.js` – Initialize Socket.io connection to backend
  - `api.js` – Axios instance with auth headers
- **`frontend/src/main.jsx`** – Vite entry point
- **`frontend/src/App.jsx`** – Router (Home, Login, CreateRoom, Room)

## Key Data Flows

### Authentication Flow
1. User submits `/auth/register` or `/auth/login` with email/password
2. Backend hashes password (bcryptjs), checks DB, creates JWT token
3. Frontend stores JWT in localStorage; includes in Authorization header for protected requests
4. Middleware verifies JWT, attaches userId to req object
5. WebSocket connection handshake validates JWT via query params or auth headers

### Room/Document Collaboration Flow
1. User creates room via `POST /rooms` (with mode: "editor" or "whiteboard")
2. Room stored in MongoDB with schema: `{ _id, title, mode, ownerId, collaborators[], content, version, lastModified }`
3. Frontend fetches room via `GET /rooms/:id`; connects WebSocket to room namespace
4. Changes (text edits, canvas strokes) emit `edit` event with `{ userId, documentId, timestamp, delta/drawData }`
5. Backend broadcasts to all users in room via `socket.broadcast.to(roomId)`
6. Database updates after throttled interval (1-2s) to prevent write storms
7. Disconnect handler removes user from `collaborators[]`; notifies others

### Real-Time Update Pattern
- **Text Editor**: Emit Quill delta (`{ ops: [...] }`) on change
- **Whiteboard**: Emit canvas path (`{ x, y, color, size }`) on draw
- Always include `userId` and `timestamp` for ordering/attribution
- Receiver patches local state immediately; DB sync is eventual

## Module Conventions

### Backend
- **Controllers**: Export named async functions; use try-catch; return `{ success, data, message }`
- **Routes**: Use middleware array pattern: `router.post('/path', [authMiddleware], controllerFn)`
- **Models**: Export Mongoose model directly: `module.exports = mongoose.model('Document', schema)`
- **Socket handlers**: Attach handlers to `io.on('connection', socket => { socket.on('event', ...) })`

### Frontend
- **Hooks**: Return object with state/methods; access socket from context: `const { socket } = useSocket()`
- **Components**: Lift socket listeners to parent; avoid stale closures by including deps in useEffect
- **Context**: Single SocketContext provides socket instance + room data; use useContext(SocketContext)
- **Utils**: `api.js` exports axios instance with JWT header interceptor; `socket.js` returns connected Socket.io client

## Development Conventions

### Error Handling
- Controllers: Wrap in try-catch; send HTTP error codes (400 validation, 401 auth, 404 not found, 500 server)
- Include `{ error: "description" }` in response body; log to console with userId/documentId context
- Frontend: Catch API errors in .catch() blocks; show toast/modal to user; log to console for debugging

### Data Validation
- **Routes**: Validate request body before calling controller (check required fields, types)
- **Controllers**: Verify user has permission (ownership or in collaborators array) before modifying document
- **Frontend**: Validate form inputs before submit; show validation errors inline
- **Sanitization**: Use MongoDB object IDs (ObjectId); escape user input if logging; validate room mode is "editor" or "whiteboard"

### WebSocket Event Patterns
- Event names: kebab-case (e.g., `join-room`, `edit`, `cursor-move`, `user-joined`)
- Payload structure: `{ userId, documentId, timestamp, data: { ... } }`
- Listeners: Backend emits to socket/room; frontend listens with `socket.on()` inside useEffect with cleanup
- Cleanup: Always call `socket.off()` on unmount to prevent memory leaks and duplicate listeners

### Testing Approach (Expected)
- **Backend**: Jest unit tests for controllers; mock mongoose and socket.io
- **Frontend**: React Testing Library for components; mock useSocket hook and socket events
- **Integration**: Use socket.io-client to test real-time events end-to-end

### TypeScript (Optional)
- If using TypeScript, define interfaces for: `User`, `Document`, `SocketPayload`, `ApiResponse`
- Backend: Strict mode enabled; middleware and controllers properly typed

## External Dependencies (Expected)

### Backend
- **express** – HTTP framework
- **mongoose** – MongoDB ODM
- **socket.io** – WebSocket server
- **jsonwebtoken** – JWT token generation/verification
- **bcryptjs** – Password hashing
- **dotenv** – Environment variables from .env
- **cors** – Cross-origin request handling

### Frontend
- **react** – UI framework
- **react-router-dom** – Client-side routing
- **socket.io-client** – WebSocket client
- **axios** – HTTP client with request interceptors
- **quill** – Rich text editor library
- **vite** – Build tool and dev server

## Common Workflows

### Adding a New Collaboration Feature
1. Extend Document schema in `models/Document.js`
2. Add controller method in `controllers/collabController.js`
3. Add route in `routes/collab.js` with auth middleware
4. If real-time: add WebSocket handler in `socket/handlers.js`
5. Add React component(s) in `components/` and wire socket listeners
6. Test with authenticated client connection

### Debugging

#### Backend Issues
- Check `.env` for correct MongoDB URI and JWT secret
- Enable `console.log` in `middleware/auth.js` to verify JWT flow
- Monitor WebSocket rooms in `socket/handlers.js` to diagnose sync issues
- Use MongoDB Compass to inspect document structure and see recent writes

#### Frontend Issues
- Check browser DevTools Network tab for API errors and response codes
- Inspect Console for socket connection logs and event emissions
- Use React DevTools to verify hook state and context values
- Test locally with `VITE_API_URL=http://localhost:5000` in `.env`

### Local Development Setup
1. **Backend**: `cd backend && npm install && npm start` (runs on PORT 5000)
2. **Frontend**: `cd frontend && npm install && npm run dev` (runs on localhost:5173)
3. **Database**: Start MongoDB locally (`mongodb://localhost:27017/collab-tool`)
4. **Testing**: Create user, create room, open in two browser windows to test real-time sync

### Environment Variables
- **Backend**: `MONGODB_URI`, `JWT_SECRET`, `PORT=5000`, `NODE_ENV=development`
- **Frontend**: `VITE_API_URL=http://localhost:5000`

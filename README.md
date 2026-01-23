#real-time-collaboration-tool

*COMPANY*: CODTECH IT SOLUTIONS

*NAME*: SAYALI SURYAKANT SATAM

*INTERN ID*: CTIS1140

*DOMAIN*: MERN STACK WEB DEVELOPEMENT

*DURATION*: 6 Weeks

*MENTOR*: NEELA SANTOSH

# Real-Time Collaboration Tool

A full-stack real-time collaboration platform supporting both **text editing** (Quill) and **whiteboard drawing** modes. Users create/join rooms, authenticate via JWT, and see live updates via WebSocket. Built with Node.js/Express backend and React/Vite frontend.

## Overview

The Real-Time Collaboration Tool is a modern web application that enables teams to work together seamlessly on documents and drawings in real-time. Whether you're writing documents, brainstorming with diagrams, or collaborating on projects, this platform provides an intuitive interface for multi-user collaboration with persistent data storage and instant synchronization across all connected clients.

## Key Features

- ✅ **Real-Time Text Editing** – Collaborative document editing with Quill rich text editor supporting formatting options (bold, italic, underline, lists, headers)
- ✅ **Live Whiteboard Drawing** – Interactive canvas for sketching, drawing, and brainstorming with customizable brush sizes and colors
- ✅ **User Authentication** – Secure JWT-based authentication with bcryptjs password hashing for user registration and login
- ✅ **Room Management** – Create collaboration rooms, choose between editor or whiteboard mode, manage access and collaborators
- ✅ **Multi-User Synchronization** – WebSocket-powered real-time updates ensuring all users see changes instantly
- ✅ **Cursor Tracking** – See where other collaborators are working with real-time cursor position tracking
- ✅ **Persistent Storage** – MongoDB backend automatically saves all changes with version tracking
- ✅ **User Management** – Add collaborators to rooms, view active users, track who's connected

## Technology Stack

### Backend Architecture
- **Node.js & Express** – Lightweight HTTP API server for handling REST requests
- **MongoDB & Mongoose** – NoSQL database with object modeling for flexible schema management
- **Socket.io** – WebSocket library enabling bidirectional real-time communication between server and clients
- **JWT (jsonwebtoken)** – Token-based authentication system for secure API access
- **bcryptjs** – Password hashing and verification for secure credential storage
- **CORS** – Cross-Origin Resource Sharing for browser security
- **dotenv** – Environment variable management for configuration

### Frontend Architecture
- **React 18** – Modern UI framework with hooks and functional components
- **React Router v6** – Client-side routing for multi-page navigation
- **Socket.io-client** – WebSocket client for real-time communication
- **Quill** – Powerful rich text editor library with extensive formatting options
- **Axios** – Promise-based HTTP client with interceptor support
- **Vite** – Fast build tool and dev server with hot module replacement
- **CSS3** – Modern styling with responsive design

## Project Structure

```
real-time-collaboration-tool/
├── backend/                          # Node.js/Express backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB connection setup
│   │   ├── models/
│   │   │   ├── User.js             # User schema (email, password, created date)
│   │   │   └── Document.js         # Room/document schema (content, collaborators, version)
│   │   ├── controllers/
│   │   │   ├── authController.js   # Register/login logic
│   │   │   └── collabController.js # Room CRUD operations
│   │   ├── routes/
│   │   │   ├── auth.js             # Authentication endpoints
│   │   │   └── collab.js           # Collaboration endpoints
│   │   ├── middleware/
│   │   │   └── auth.js             # JWT verification middleware
│   │   └── socket/
│   │       └── handlers.js         # WebSocket event handlers
│   ├── server.js                    # Express + Socket.io server entry point
│   └── package.json
│
├── frontend/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Navigation bar with user info
│   │   │   ├── Editor/
│   │   │   │   ├── QuillEditor.jsx # Rich text editor component
│   │   │   │   └── Toolbar.jsx     # Formatting toolbar
│   │   │   └── Whiteboard/
│   │   │       ├── CanvasBoard.jsx # Canvas drawing component
│   │   │       └── DrawingTools.jsx# Brush, eraser, color picker
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Landing page with room list
│   │   │   ├── Login.jsx           # Login form
│   │   │   ├── Register.jsx        # Registration form
│   │   │   ├── CreateRoom.jsx      # New room creation wizard
│   │   │   └── Room.jsx            # Main collaboration room container
│   │   ├── context/
│   │   │   └── SocketContext.jsx   # Global socket instance provider
│   │   ├── hooks/
│   │   │   └── useAuth.js          # Authentication state management
│   │   ├── utils/
│   │   │   ├── api.js              # Axios instance with auth interceptor
│   │   │   └── socket.js           # Socket.io client initialization
│   │   ├── App.jsx                 # Main app component with routing
│   │   └── main.jsx                # Vite entry point
│   └── package.json
│
└── README.md                         # This file
```

## Getting Started

### Prerequisites
- **Node.js** v16 or higher (download from nodejs.org)
- **MongoDB** local instance or cloud connection (MongoDB Atlas free tier available)
- **npm** or **yarn** package manager
- **Git** for version control

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file in backend directory:**
```env
MONGODB_URI=mongodb://localhost:27017/collab-tool
JWT_SECRET=your-super-secret-key-change-this-in-production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174
```

4. **Start MongoDB** (if running locally):
```bash
# Windows: Use MongoDB Compass or run mongod service
# Mac/Linux: brew services start mongodb-community
```

5. **Start the backend server:**
```bash
npm start
# or with auto-reload during development:
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file in frontend directory:**
```env
VITE_API_URL=http://localhost:5000
```

4. **Start development server:**
```bash
npm run dev
```

Frontend runs on `http://localhost:5174`

## API Endpoints

### Authentication Routes
- `POST /api/auth/register` – Register new user account with email/password
- `POST /api/auth/login` – Login existing user and receive JWT token

### Collaboration Routes
- `POST /api/collab/rooms` – Create new room (editor or whiteboard mode)
- `GET /api/collab/rooms` – Get all rooms for authenticated user
- `GET /api/collab/rooms/:roomId` – Fetch specific room details and content
- `PUT /api/collab/rooms/:roomId` – Update room content (text or drawing)
- `DELETE /api/collab/rooms/:roomId` – Delete room permanently
- `POST /api/collab/rooms/:roomId/collaborator` – Add user as collaborator

## WebSocket Events

### Emitted from Client
- `join-room` – User joins a room (includes roomId and userId)
- `edit` – Text editor changes (includes delta operations and timestamp)
- `draw` – Whiteboard stroke (includes coordinates, color, brush size)
- `cursor-move` – User cursor position (for cursor tracking)
- `disconnect` – User disconnects from room

### Received from Server
- `user-joined` – Notification that another user joined
- `user-left` – Notification that a user disconnected
- `room-state` – Initial room content when joining
- `edit` – Remote user's text changes to synchronize
- `draw` – Remote user's drawing strokes
- `cursor-move` – Remote user cursor positions
- `collaborators-updated` – Changes to room collaborator list

## Usage Guide

### First Time Setup
1. Open `http://localhost:5174` in your browser
2. Click "Register" and create account with email and password
3. Login with your credentials

### Creating a Room
1. Click "Create New Room" on home page
2. Enter room title (e.g., "Project Planning")
3. Select mode: "Editor" for text or "Whiteboard" for drawing
4. Click create and you're ready to collaborate

### Collaborating
1. Share room link with team members
2. They can join directly or search room by ID
3. Start editing or drawing – changes appear instantly
4. See active collaborators list and cursor positions
5. All changes auto-save to database

### Exiting a Room
1. Click "Leave Room" to disconnect
2. Data is preserved automatically
3. Rejoin anytime to continue where you left off

## Architecture & Data Flow

### Authentication Flow
1. User submits email/password via registration form
2. Backend hashes password with bcryptjs (10 salt rounds)
3. User document saved to MongoDB
4. On login, password verified and JWT token generated
5. Token stored in browser localStorage
6. Token included in Authorization header for all API requests
7. Middleware verifies token on each protected route

### Real-Time Collaboration Flow
1. User creates room via POST endpoint (room stored in MongoDB)
2. Frontend connects WebSocket with room ID
3. Server adds user to room namespace
4. User sees initial room content via `room-state` event
5. Text edits emit Quill delta operations (JSON format)
6. Whiteboard strokes emit canvas path data
7. Server broadcasts all changes to other users in room
8. Database updated with throttling to prevent write storms
9. On disconnect, user removed from collaborators list

### Data Persistence
- User credentials encrypted in MongoDB
- Room content versioned with timestamps
- Changes stored with user ID attribution
- MongoDB indexes on userId, roomId for fast queries
- Automatic cleanup on room deletion

## Development Workflow

### Adding a New Feature
1. Extend MongoDB schema in `backend/src/models/Document.js`
2. Create controller method in `backend/src/controllers/collabController.js`
3. Add route in `backend/src/routes/collab.js` with auth middleware
4. Implement WebSocket handler in `backend/src/socket/handlers.js` if real-time needed
5. Build React component in `frontend/src/components/`
6. Wire socket listeners with useEffect in component
7. Test with multiple browser windows

### Debugging Tips

**Backend Issues:**
- Verify MongoDB running with `db.adminCommand('ping')` in MongoDB Compass
- Check `.env` variables match configuration
- Enable debug logging in socket handlers
- Monitor console for uncaught exceptions
- Use MongoDB Atlas charts for connection stats

**Frontend Issues:**
- Check Network tab for API 401/403 errors (auth issues)
- Verify VITE_API_URL points to correct backend
- Console shows socket connection/disconnection logs
- React DevTools shows component state and context
- Clear localStorage if token corrupted

## Testing

### Manual Testing Checklist
- [ ] Register new user with email validation
- [ ] Login with correct credentials
- [ ] Reject login with wrong password
- [ ] Create room in editor mode
- [ ] Create room in whiteboard mode
- [ ] Open same room in two windows
- [ ] Type in editor, verify sync
- [ ] Draw on whiteboard, verify sync
- [ ] See cursor position updates
- [ ] Disconnect and reconnect
- [ ] Verify data persisted
- [ ] Test all editor formatting
- [ ] Test color/brush changes
- [ ] Add collaborator to room

## Deployment

### Backend Deployment (Railway/Heroku/AWS)
1. Create account and connect GitHub repository
2. Set environment variables: MONGODB_URI, JWT_SECRET, NODE_ENV=production
3. Configure Node.js version 16+
4. Deploy creates scalable backend URL
5. Frontend .env VITE_API_URL points to production URL

### Frontend Deployment (Vercel/Netlify)
1. Connect GitHub repository
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variables: VITE_API_URL=production-backend-url
5. Deploy automatically on push to main branch

## Performance Optimization

- WebSocket events throttled (50ms minimum between broadcasts)
- Database writes batched every 1-2 seconds
- Quill delta operations sent incrementally (not full document)
- Canvas strokes sent as path segments not full canvas
- JWT tokens cached in localStorage to minimize auth requests
- React components memoized to prevent unnecessary re-renders

## Security Considerations

- Passwords hashed with bcryptjs 10 salt rounds
- JWT tokens expire and refresh on login
- CORS configured to only allow frontend origin
- Middleware validates user permission before room access
- MongoDB ObjectIds prevent ID enumeration attacks
- Environment variables never committed to repository
- Input validation on all API endpoints
- WebSocket authentication via JWT query params

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License – Feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with ❤️ for real-time collaboration

<img width="1918" height="1078" alt="Image" src="https://github.com/user-attachments/assets/c458cc9c-849d-4294-8baf-5dad66bbb33a" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/1f61eb14-a0e6-499b-b752-b7e10378426f" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/4c7db2df-d319-4d84-9c34-97cb96c1d695" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/b296181d-068b-44d0-a5cb-e13ab30815f6" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/71ef16cc-5601-4419-ae1c-77bf94341510" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/78d1d0be-845d-48aa-a6f1-83c103e406e6" />

# Quick Start Guide

## Installation & Setup

### 1. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/collab-tool
JWT_SECRET=change-this-secret-key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174
```

Start backend:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

Start frontend:
```bash
npm run dev
```

Frontend will run on `http://localhost:5174`

### 3. Database
Make sure MongoDB is running locally:
```bash
mongod
```

Or use MongoDB Atlas cloud database by updating `MONGODB_URI` in `.env`

## What's Included

### Backend Files Created:
- ✅ `server.js` - Express + Socket.io setup
- ✅ `src/config/db.js` - MongoDB connection
- ✅ `src/models/Document.js` - Document schema
- ✅ `src/models/User.js` - User schema
- ✅ `src/controllers/authController.js` - Auth logic
- ✅ `src/controllers/collabController.js` - Room management
- ✅ `src/middleware/auth.js` - JWT verification
- ✅ `src/routes/auth.js` - Auth endpoints
- ✅ `src/routes/collab.js` - Collab endpoints
- ✅ `src/socket/handlers.js` - WebSocket events
- ✅ `package.json` - Dependencies

### Frontend Files Created:
- ✅ `src/App.jsx` - Main app component with routing
- ✅ `src/main.jsx` - React entry point
- ✅ `src/components/Navbar.jsx` - Navigation bar
- ✅ `src/components/Room/Room.jsx` - Room container
- ✅ `src/components/Editor/QuillEditor.jsx` - Text editor
- ✅ `src/components/Whiteboard/CanvasBoard.jsx` - Drawing canvas
- ✅ `src/components/Whiteboard/DrawingTools.jsx` - Drawing toolbar
- ✅ `src/pages/Home.jsx` - Room list
- ✅ `src/pages/Login.jsx` - Auth page
- ✅ `src/pages/CreateRoom.jsx` - Room creation
- ✅ `src/hooks/useAuth.js` - Auth hook
- ✅ `src/hooks/useSocket.js` - Socket hook
- ✅ `src/context/SocketContext.jsx` - Socket context
- ✅ `src/utils/api.js` - Axios setup
- ✅ `src/utils/socket.js` - Socket.io setup
- ✅ `public/index.html` - HTML entry
- ✅ `vite.config.js` - Vite config
- ✅ CSS files for all components

### Root Files Created:
- ✅ `README.md` - Project documentation
- ✅ `.gitignore` - Git ignore rules
- ✅ `.eslintrc.js` - ESLint configuration
- ✅ `.github/copilot-instructions.md` - AI assistant guide

## Features Ready to Use

### Authentication
- ✅ User registration
- ✅ User login with JWT
- ✅ Protected routes
- ✅ Auto logout on token expiry

### Collaboration
- ✅ Create/delete rooms
- ✅ List user's rooms
- ✅ Real-time sync via WebSocket
- ✅ Multi-user editing

### Text Editor
- ✅ Quill rich text editor
- ✅ Formatting (bold, italic, headers, lists)
- ✅ Real-time synchronization
- ✅ Auto-save to database

### Whiteboard
- ✅ Canvas drawing
- ✅ Brush tool with color picker
- ✅ Eraser tool
- ✅ Adjustable brush size
- ✅ Clear canvas button
- ✅ Real-time drawing sync

## Testing the App

1. **Open two terminals:**
   - Terminal 1: `cd backend && npm run dev`
   - Terminal 2: `cd frontend && npm run dev`

2. **Open two browsers:**
   - Browser 1: `http://localhost:5174`
   - Browser 2: `http://localhost:5174`

3. **Test workflow:**
   - Register in Browser 1 (e.g., user1@test.com)
   - Register in Browser 2 (e.g., user2@test.com)
   - User 1 creates a room
   - User 1 adds User 2 as collaborator
   - Both can now edit/draw in real-time

## Troubleshooting

**Port already in use:**
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 5174 (frontend)
lsof -ti:5174 | xargs kill -9
```

**MongoDB connection error:**
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in `.env`
- Or use MongoDB Atlas: `mongodb+srv://user:pass@cluster.mongodb.net/collab-tool`

**Socket connection failed:**
- Check browser console for errors
- Ensure backend is running on port 5000
- Verify VITE_API_URL in frontend `.env`

**npm install fails:**
```bash
rm package-lock.json
npm cache clean --force
npm install
```

## Next Steps

1. Install dependencies and start the app
2. Test authentication and room creation
3. Test real-time sync in two browsers
4. Customize styling and branding
5. Deploy to production (Heroku/Railway for backend, Vercel/Netlify for frontend)

---

Happy collaborating! 🚀

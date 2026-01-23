#real-time-collaboration-tool

*COMPANY*: CODTECH IT SOLUTIONS

*NAME*: SAYALI SURYAKANT SATAM

*INTERN ID*: CTIS1140

*DOMAIN*: MERN STACK WEB DEVELOPEMENT

*DURATION*: 6 Weeks

*MENTOR*: NEELA SANTOSH

# Real-Time Collaboration Tool

A full-stack real-time collaboration platform supporting both **text editing** (Quill) and **whiteboard drawing** modes. Users create/join rooms, authenticate via JWT, and see live updates via WebSocket.

## Features

- ✅ **Real-Time Text Editing** – Collaborative document editing with Quill editor
- ✅ **Whiteboard Drawing** – Live canvas drawing with brush and eraser tools
- ✅ **User Authentication** – Secure JWT-based login and registration
- ✅ **Room Management** – Create, delete, and manage collaboration rooms
- ✅ **Multi-User Sync** – WebSocket-powered real-time synchronization
- ✅ **Collaborator Management** – Invite and manage room collaborators

## Tech Stack

### Backend
- **Node.js & Express** – HTTP API server
- **MongoDB & Mongoose** – Database and ODM
- **Socket.io** – Real-time WebSocket communication
- **JWT** – Authentication tokens
- **bcryptjs** – Password hashing

### Frontend
- **React 18** – UI framework
- **React Router** – Client-side routing
- **Socket.io-client** – WebSocket client
- **Quill** – Rich text editor
- **Axios** – HTTP client
- **Vite** – Build tool and dev server

## Project Structure

```
real-time-collaboration-tool/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── socket/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   └── .env
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with:
```env
MONGODB_URI=mongodb://localhost:27017/collab-tool
JWT_SECRET=your-secret-key-change-this
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174
```

4. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with:
```env
VITE_API_URL=http://localhost:5000
```

4. Start the dev server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5174`

## API Endpoints

### Authentication
- `POST /api/auth/register` – Register new user
- `POST /api/auth/login` – Login user

### Collaboration
- `POST /api/collab/rooms` – Create new room
- `GET /api/collab/rooms` – Get user's rooms
- `GET /api/collab/rooms/:roomId` – Get room details
- `PUT /api/collab/rooms/:roomId` – Update room content
- `DELETE /api/collab/rooms/:roomId` – Delete room
- `POST /api/collab/rooms/:roomId/collaborator` – Add collaborator

## WebSocket Events

### Client → Server
- `join-room` – Join a collaboration room
- `edit` – Send text editor changes
- `draw` – Send whiteboard drawings
- `cursor-move` – Broadcast cursor position

### Server → Client
- `user-joined` – User joined the room
- `user-left` – User left the room
- `room-state` – Initial room state
- `edit` – Remote user's text changes
- `draw` – Remote user's drawing strokes
- `cursor-move` – Remote cursor position

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create Room**: Click "Create New Room" and choose editor or whiteboard mode
3. **Invite Collaborators**: Share room link or add collaborators via email
4. **Collaborate**: Start editing or drawing in real-time with others
5. **Save**: Changes auto-save to database (no manual save needed)

## Development

### Adding Features
1. Extend MongoDB schema in `backend/src/models/`
2. Add controller logic in `backend/src/controllers/`
3. Create/update routes in `backend/src/routes/`
4. Add WebSocket handlers in `backend/src/socket/`
5. Build React components in `frontend/src/components/`
6. Wire up socket listeners in components

### Debugging

**Backend Issues:**
- Check `.env` for MongoDB URI and JWT secret
- Enable `console.log` statements in middleware
- Monitor WebSocket connections in socket handlers
- Use MongoDB Compass to inspect data

**Frontend Issues:**
- Check browser DevTools Network tab for API errors
- Inspect Console for socket connection logs
- Use React DevTools to verify hook state
- Test with `VITE_API_URL=http://localhost:5000`

## Testing

### Manual Testing
1. Open two browser windows to same room
2. Make edits in one window, verify sync in other
3. Test all editor formatting options
4. Test whiteboard drawing with different colors/sizes
5. Test user disconnect and reconnect

## Deployment

### Backend Deployment (Heroku/Railway)
1. Update MongoDB URI to cloud instance
2. Set JWT_SECRET as environment variable
3. Deploy with `git push heroku main`

### Frontend Deployment (Vercel/Netlify)
1. Update `VITE_API_URL` to production backend URL
2. Run `npm run build`
3. Deploy dist folder to static hosting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit with clear messages
5. Push to your fork
6. Create a Pull Request

## License

MIT License – Feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with ❤️ for real-time collaboration


<img width="1918" height="1078" alt="Image" src="https://github.com/user-attachments/assets/5aa145bf-52be-4ea1-80c2-19ba70ac4f75" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/2b050c03-bcdb-448e-ad1d-6673da05117c" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/285c4e86-7fc2-4f62-be37-a6b58804436d" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/b700b1e9-a9d8-41a0-99f5-02391d8407ae" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/5d278791-8cd5-48aa-8eba-034147bbde8d" />

<img width="1919" height="1079" alt="Image" src="https://github.com/user-attachments/assets/5b6bc51b-d72a-4f7a-b091-1d352a814e34" />

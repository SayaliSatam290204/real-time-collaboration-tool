const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  createRoom,
  getRoom,
  getUserRooms,
  updateRoom,
  deleteRoom,
  addCollaborator,
} = require('../controllers/collabController');

// Create a new room
router.post('/rooms', [verifyToken], createRoom);

// Get all rooms for user
router.get('/rooms', [verifyToken], getUserRooms);

// Get specific room
router.get('/rooms/:roomId', [verifyToken], getRoom);

// Update room content
router.put('/rooms/:roomId', [verifyToken], updateRoom);

// Delete room
router.delete('/rooms/:roomId', [verifyToken], deleteRoom);

// Add collaborator
router.post('/rooms/:roomId/collaborator', [verifyToken], addCollaborator);

module.exports = router;

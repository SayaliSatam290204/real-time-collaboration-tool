const Document = require('../models/Document');

// Debounce save operations (save after 1 second of inactivity)
const saveTimers = {};

const debounceDocumentSave = (roomId, updateData) => {
  // Clear existing timer
  if (saveTimers[roomId]) {
    clearTimeout(saveTimers[roomId]);
  }

  // Set new timer
  saveTimers[roomId] = setTimeout(async () => {
    try {
      await Document.findByIdAndUpdate(
        roomId,
        {
          ...updateData,
          lastModified: new Date(),
        },
        { new: true }
      );
      console.log(`Document ${roomId} saved to database`);
      delete saveTimers[roomId];
    } catch (error) {
      console.error('Error saving document:', error);
    }
  }, 1000); // Wait 1 second before saving
};

const setupSocketHandlers = (io, socket) => {
  const userId = socket.userId; // Get userId from socket object (set in middleware)

  // User joins a room
  socket.on('join-room', async (data) => {
    try {
      // Handle both object {roomId} or direct roomId string
      const roomId = typeof data === 'object' ? data.roomId : data;
      
      if (!roomId) return;

      socket.join(roomId);
      console.log(`User ${userId} joined room ${roomId}`);

      const document = await Document.findById(roomId);
      if (document) {
        // Add user to collaborators if not already there
        const isCollaborator = document.collaborators.some(
          (c) => c.userId.toString() === userId
        );

        if (!isCollaborator) {
          document.collaborators.push({
            userId,
            joinedAt: new Date(),
          });
          await document.save();
        }

        // Notify others
        socket.to(roomId).emit('user-joined', {
          userId,
          timestamp: new Date(),
          message: `User joined the room`,
        });

        // Send current document state to the joining user (including saved content)
        socket.emit('room-state', {
          content: document.content || '',
          mode: document.mode,
          title: document.title,
          users: document.collaborators,
        });
      }
    } catch (error) {
      console.error('Join room error:', error);
    }
  });

  // Handle text editor changes
  socket.on('edit', (data) => {
    try {
      const { roomId, html, delta } = data;

      if (!roomId) return;

      console.log(`Edit event in room ${roomId}: content length = ${html ? html.length : 0}`);

      // Broadcast to all users in the room EXCEPT sender
      socket.to(roomId).emit('edit', {
        userId,
        html,
        delta,
        timestamp: new Date(),
      });

      // Debounced save to database
      debounceDocumentSave(roomId, {
        content: html || delta, // Save HTML for text editor
      });
    } catch (error) {
      console.error('Edit error:', error);
    }
  });

  // Handle whiteboard drawing
  socket.on('draw', (data) => {
    try {
      const { roomId, paths, color, size } = data;

      if (!roomId) return;

      console.log(`Draw event in room ${roomId}: ${paths ? paths.length : 0} paths`);

      // Broadcast to all users in the room (including sender for immediate visual feedback)
      socket.to(roomId).emit('draw', {
        userId,
        paths,
        color,
        size,
        timestamp: new Date(),
      });

      // For whiteboard, append drawing data (canvas-based)
      // Store the drawing stroke as part of content
      debounceDocumentSave(roomId, {
        content: {
          type: 'whiteboard',
          data: {
            paths,
            color,
            size,
            timestamp: new Date(),
          },
        },
      });
    } catch (error) {
      console.error('Draw error:', error);
    }
  });

  // Handle cursor position
  socket.on('cursor-move', (data) => {
    try {
      const { roomId, x, y } = data;

      // Broadcast cursor position to other users
      socket.to(roomId).emit('cursor-move', {
        userId,
        x,
        y,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Cursor move error:', error);
    }
  });

  // Handle disconnection
  socket.on('disconnect', async () => {
    try {
      console.log(`User ${userId} disconnected`);
      // Notify all rooms that user left
      socket.broadcast.emit('user-left', {
        userId,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
};

module.exports = setupSocketHandlers;

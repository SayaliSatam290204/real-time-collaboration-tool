const Document = require('../models/Document');
const User = require('../models/User');

exports.createRoom = async (req, res) => {
  try {
    const { title, mode } = req.body;
    const userId = req.userId; // Set by auth middleware

    // Validation
    if (!title || !mode) {
      return res.status(400).json({
        success: false,
        error: 'Title and mode (editor/whiteboard) are required',
      });
    }

    if (!['editor', 'whiteboard'].includes(mode)) {
      return res.status(400).json({
        success: false,
        error: 'Mode must be either "editor" or "whiteboard"',
      });
    }

    // Create document
    const document = new Document({
      title,
      mode,
      ownerId: userId,
      content: mode === 'editor' ? { ops: [] } : [],
      collaborators: [{ userId, joinedAt: new Date() }],
    });

    await document.save();

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: document,
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create room',
    });
  }
};

exports.getRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const document = await Document.findById(roomId)
      .populate('ownerId', 'name email')
      .populate('collaborators.userId', 'name email');

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch room',
    });
  }
};

exports.getUserRooms = async (req, res) => {
  try {
    const userId = req.userId;

    const documents = await Document.find({
      $or: [
        { ownerId: userId },
        { 'collaborators.userId': userId },
      ],
    })
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.error('Get user rooms error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rooms',
    });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    const document = await Document.findById(roomId);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    // Check permission
    const isOwner = document.ownerId.toString() === userId;
    const isCollaborator = document.collaborators.some(
      (c) => c.userId.toString() === userId
    );

    if (!isOwner && !isCollaborator) {
      return res.status(403).json({
        success: false,
        error: 'Permission denied',
      });
    }

    // Update content
    if (content !== undefined) {
      document.content = content;
      document.version += 1;
      document.lastModified = new Date();
    }

    await document.save();

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: document,
    });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update room',
    });
  }
};

exports.deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;

    const document = await Document.findById(roomId);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    if (document.ownerId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Permission denied',
      });
    }

    await Document.findByIdAndDelete(roomId);

    res.json({
      success: true,
      message: 'Room deleted successfully',
    });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete room',
    });
  }
};

exports.addCollaborator = async (req, res) => {
  try {
    const { roomId, collaboratorEmail } = req.body;
    const userId = req.userId;

    const document = await Document.findById(roomId);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    if (document.ownerId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Permission denied',
      });
    }

    const collaborator = await User.findOne({ email: collaboratorEmail });
    if (!collaborator) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const alreadyExists = document.collaborators.some(
      (c) => c.userId.toString() === collaborator._id.toString()
    );

    if (alreadyExists) {
      return res.status(400).json({
        success: false,
        error: 'User is already a collaborator',
      });
    }

    document.collaborators.push({
      userId: collaborator._id,
      joinedAt: new Date(),
    });

    await document.save();

    res.json({
      success: true,
      message: 'Collaborator added successfully',
      data: document,
    });
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add collaborator',
    });
  }
};

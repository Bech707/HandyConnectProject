const express = require('express');
const { Message, Conversation } = require('../models/MessageModel');
const Booking = require('../models/BookingModel');
const Task = require('../models/TaskModel');
const User = require('../models/UserModel');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// @route   GET /api/messages/conversations
// @desc    Get user's conversations
// @access  Private
router.get('/conversations', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const conversations = await Conversation.find({
      participants: req.user._id,
      isActive: true
    })
    .populate([
      { 
        path: 'participants', 
        select: 'name profilePictureUrl isOnline lastActive',
        match: { _id: { $ne: req.user._id } }
      },
      { 
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'name'
        }
      },
      { path: 'relatedBooking', select: 'title status' },
      { path: 'relatedTask', select: 'title status' }
    ])
    .sort({ lastActivity: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Get unread count for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          recipient: req.user._id,
          isRead: false
        });

        return {
          ...conv.toObject(),
          unreadCount,
          otherParticipant: conv.participants[0] // Since we filtered out current user
        };
      })
    );

    res.json({
      success: true,
      conversations: conversationsWithUnread
    });

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching conversations'
    });
  }
});

// @route   GET /api/messages/conversations/:id
// @desc    Get messages in a conversation
// @access  Private
router.get('/conversations/:id', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const conversationId = req.params.id;

    // Check if user is part of this conversation
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user._id
    }).populate('participants', 'name profilePictureUrl');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied'
      });
    }

    // Get messages with pagination
    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name profilePictureUrl')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Mark messages as read for the current user
    await Message.updateMany(
      {
        conversation: conversationId,
        recipient: req.user._id,
        isRead: false
      },
      {
        isRead: true,
        readAt: new Date()
      }
    );

    res.json({
      success: true,
      conversation,
      messages: messages.reverse() // Reverse to show oldest first
    });

  } catch (error) {
    console.error('Get conversation messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching messages'
    });
  }
});

// @route   POST /api/messages/conversations
// @desc    Create or get existing conversation
// @access  Private
router.post('/conversations', async (req, res) => {
  try {
    const { recipientId, relatedBooking, relatedTask } = req.body;

    if (!recipientId) {
      return res.status(400).json({
        success: false,
        message: 'Recipient ID is required'
      });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId] },
      $or: [
        { relatedBooking: relatedBooking || null },
        { relatedTask: relatedTask || null },
        { $and: [{ relatedBooking: null }, { relatedTask: null }] }
      ]
    });

    if (!conversation) {
      // Create new conversation
      conversation = new Conversation({
        participants: [req.user._id, recipientId],
        relatedBooking: relatedBooking || null,
        relatedTask: relatedTask || null
      });
      await conversation.save();
    }

    await conversation.populate([
      { path: 'participants', select: 'name profilePictureUrl isOnline' },
      { path: 'relatedBooking', select: 'title status' },
      { path: 'relatedTask', select: 'title status' }
    ]);

    res.json({
      success: true,
      conversation
    });

  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating conversation'
    });
  }
});

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { conversationId, text, images, documents, messageType = 'text' } = req.body;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: 'Conversation ID is required'
      });
    }

    if (!text && (!images || images.length === 0) && (!documents || documents.length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Check if user is part of this conversation
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied'
      });
    }

    // Get recipient
    const recipientId = conversation.participants.find(
      id => id.toString() !== req.user._id.toString()
    );

    // Create message
    const newMessage = new Message({
      conversation: conversationId,
      sender: req.user._id,
      recipient: recipientId,
      content: {
        text: text || '',
        images: images || [],
        documents: documents || [],
        messageType
      },
      relatedBooking: conversation.relatedBooking,
      relatedTask: conversation.relatedTask
    });

    await newMessage.save();

    // Update conversation
    conversation.lastMessage = newMessage._id;
    conversation.lastActivity = new Date();
    await conversation.save();

    // Populate message for response
    await newMessage.populate('sender', 'name profilePictureUrl');

    res.status(201).json({
      success: true,
      message: newMessage
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending message'
    });
  }
});

// @route   PUT /api/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/:id/read', async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    if (!message.isRead) {
      message.isRead = true;
      message.readAt = new Date();
      await message.save();
    }

    res.json({
      success: true,
      message: 'Message marked as read'
    });

  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking message as read'
    });
  }
});

// @route   GET /api/messages/unread-count
// @desc    Get total unread message count
// @access  Private
router.get('/unread-count', async (req, res) => {
  try {
    const unreadCount = await Message.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.json({
      success: true,
      unreadCount
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching unread count'
    });
  }
});

// @route   DELETE /api/messages/conversations/:id
// @desc    Archive/deactivate a conversation
// @access  Private
router.delete('/conversations/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    conversation.isActive = false;
    await conversation.save();

    res.json({
      success: true,
      message: 'Conversation archived'
    });

  } catch (error) {
    console.error('Archive conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error archiving conversation'
    });
  }
});

module.exports = router;

const express = require('express');
const { protect } = require('../middleware/auth');
const { Chat, Message } = require('../models/index');
const r = express.Router();
r.get('/chats', protect, async (req, res) => {
  const chats = await Chat.find({ participants: req.user.id }).populate('participants', 'name avatar').populate('lastMessage').sort('-updatedAt');
  res.json({ success: true, chats });
});
r.post('/chats', protect, async (req, res) => {
  const { participantId } = req.body;
  let chat = await Chat.findOne({ participants: { $all: [req.user.id, participantId], $size: 2 }, isGroup: false });
  if (!chat) chat = await Chat.create({ participants: [req.user.id, participantId] });
  res.json({ success: true, chat });
});
r.get('/chats/:chatId/messages', protect, async (req, res) => {
  const messages = await Message.find({ chat: req.params.chatId }).populate('sender', 'name avatar').sort('createdAt').limit(100);
  res.json({ success: true, messages });
});
r.post('/chats/:chatId/messages', protect, async (req, res) => {
  const msg = await Message.create({ chat: req.params.chatId, sender: req.user.id, content: req.body.content });
  await Chat.findByIdAndUpdate(req.params.chatId, { lastMessage: msg._id });
  const populated = await Message.findById(msg._id).populate('sender', 'name avatar');
  global.io?.to(req.params.chatId).emit('message', populated);
  res.status(201).json({ success: true, message: populated });
});
module.exports = r;

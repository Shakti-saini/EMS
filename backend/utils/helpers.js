const { Notification } = require('../models/index');

const createNotification = async ({ userId, title, message, type, link }) => {
  try {
    const notif = await Notification.create({ user: userId, title, message, type: type || 'general', link });
    if (global.io) global.io.to(userId.toString()).emit('notification', notif);
    return notif;
  } catch (err) { console.error('Notification error:', err); }
};

const paginateQuery = (query, page, limit) => query.skip((page - 1) * limit).limit(limit);

module.exports = { createNotification, paginateQuery };

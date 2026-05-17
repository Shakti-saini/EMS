const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/advancedControllers');
const r = express.Router();
r.get('/', protect, ctrl.getDashboard);
module.exports = r;

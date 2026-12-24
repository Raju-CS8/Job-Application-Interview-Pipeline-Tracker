const express = require('express');
const analyticsController = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/overview', analyticsController.getOverview);

module.exports = router;

const express = require('express');
const authRoutes = require('./auth.routes');
const applicationRoutes = require('./application.routes');
const analyticsRoutes = require('./analytics.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;

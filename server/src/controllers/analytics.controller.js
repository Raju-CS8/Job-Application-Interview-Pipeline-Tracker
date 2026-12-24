const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analytics.service');

const getOverview = asyncHandler(async (req, res) => {
  const analytics = await analyticsService.getDashboardAnalytics(req.user);
  res.status(200).json({
    success: true,
    data: analytics,
  });
});

module.exports = {
  getOverview,
};

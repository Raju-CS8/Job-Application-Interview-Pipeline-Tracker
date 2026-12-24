const mongoose = require('mongoose');
const { Application, STAGES } = require('../models/application.model');

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getDashboardAnalytics(user) {
  const userObjectId = new mongoose.Types.ObjectId(user._id);
  const now = new Date();
  const weekStart = startOfWeek(now);
  const sixWeeksAgo = new Date(weekStart);
  sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 35);

  const nextSevenDays = new Date(now);
  nextSevenDays.setDate(nextSevenDays.getDate() + 7);

  const [facetResult] = await Application.aggregate([
    { $match: { user: userObjectId } },
    {
      $facet: {
        stageCounts: [
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ],
        sourceStats: [
          {
            $group: {
              _id: '$source',
              total: { $sum: 1 },
              responded: {
                $sum: {
                  $cond: [
                    { $in: ['$status', ['screening', 'interview', 'offer', 'rejected']] },
                    1,
                    0,
                  ],
                },
              },
              interviews: {
                $sum: {
                  $cond: [{ $in: ['$status', ['interview', 'offer']] }, 1, 0],
                },
              },
            },
          },
          { $sort: { total: -1 } },
        ],
        summaryMetrics: [
          {
            $group: {
              _id: null,
              totalApplications: { $sum: 1 },
              activeApplications: {
                $sum: {
                  $cond: [
                    { $in: ['$status', ['wishlist', 'applied', 'screening', 'interview']] },
                    1,
                    0,
                  ],
                },
              },
              submittedCount: {
                $sum: {
                  $cond: [{ $ne: ['$status', 'wishlist'] }, 1, 0],
                },
              },
              respondedCount: {
                $sum: {
                  $cond: [
                    {
                      $or: [
                        { $in: ['$status', ['screening', 'interview', 'offer']] },
                        { $gt: [{ $size: { $ifNull: ['$interviews', []] } }, 0] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              interviewStageCount: {
                $sum: {
                  $cond: [
                    {
                      $or: [
                        { $in: ['$status', ['interview', 'offer']] },
                        { $gt: [{ $size: { $ifNull: ['$interviews', []] } }, 0] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              offersCount: {
                $sum: {
                  $cond: [{ $eq: ['$status', 'offer'] }, 1, 0],
                },
              },
              appliedThisWeek: {
                $sum: {
                  $cond: [{ $gte: ['$appliedDate', weekStart] }, 1, 0],
                },
              },
            },
          },
        ],
        weeklyActivity: [
          { $match: { appliedDate: { $gte: sixWeeksAgo } } },
          {
            $group: {
              _id: {
                year: { $isoWeekYear: '$appliedDate' },
                week: { $isoWeek: '$appliedDate' },
              },
              count: { $sum: 1 },
              weekStart: { $min: '$appliedDate' },
            },
          },
          { $sort: { '_id.year': 1, '_id.week': 1 } },
        ],
        upcomingInterviews: [
          { $unwind: '$interviews' },
          {
            $match: {
              'interviews.outcome': 'scheduled',
              'interviews.scheduledAt': { $gte: now },
            },
          },
          {
            $project: {
              _id: '$interviews._id',
              applicationId: '$_id',
              company: '$company',
              role: '$role',
              roundName: '$interviews.roundName',
              scheduledAt: '$interviews.scheduledAt',
              durationMinutes: '$interviews.durationMinutes',
              interviewer: '$interviews.interviewer',
              meetingLink: '$interviews.meetingLink',
            },
          },
          { $sort: { scheduledAt: 1 } },
          { $limit: 5 },
        ],
        followUps: [
          {
            $match: {
              followUpDate: { $ne: null, $lte: nextSevenDays },
              status: { $in: ['wishlist', 'applied', 'screening', 'interview'] },
            },
          },
          {
            $project: {
              company: 1,
              role: 1,
              status: 1,
              priority: 1,
              followUpDate: 1,
              isOverdue: { $lt: ['$followUpDate', now] },
            },
          },
          { $sort: { followUpDate: 1 } },
          { $limit: 6 },
        ],
      },
    },
  ]);

  const rawSummary = facetResult?.summaryMetrics?.[0] || {
    totalApplications: 0,
    activeApplications: 0,
    submittedCount: 0,
    respondedCount: 0,
    interviewStageCount: 0,
    offersCount: 0,
    appliedThisWeek: 0,
  };

  const responseRate =
    rawSummary.submittedCount > 0
      ? Math.round((rawSummary.respondedCount / rawSummary.submittedCount) * 100)
      : 0;

  const offerRate =
    rawSummary.submittedCount > 0
      ? Math.round((rawSummary.offersCount / rawSummary.submittedCount) * 100)
      : 0;

  const stageMap = new Map(
    (facetResult?.stageCounts || []).map((item) => [item._id, item.count])
  );

  const stageBreakdown = STAGES.map((stage) => ({
    stage,
    count: stageMap.get(stage) || 0,
  }));

  const sourceEffectiveness = (facetResult?.sourceStats || []).map((item) => ({
    source: item._id || 'Other',
    total: item.total,
    responded: item.responded,
    interviews: item.interviews,
    responseRate: item.total > 0 ? Math.round((item.responded / item.total) * 100) : 0,
  }));

  const weeklyTrend = (facetResult?.weeklyActivity || []).map((item) => ({
    label: `W${item._id.week}`,
    count: item.count,
  }));

  return {
    summary: {
      totalApplications: rawSummary.totalApplications,
      activeApplications: rawSummary.activeApplications,
      interviewStageCount: rawSummary.interviewStageCount,
      offersCount: rawSummary.offersCount,
      responseRate,
      offerRate,
      appliedThisWeek: rawSummary.appliedThisWeek,
      weeklyGoal: user.weeklyGoal || 10,
    },
    stageBreakdown,
    sourceEffectiveness,
    weeklyTrend,
    upcomingInterviews: facetResult?.upcomingInterviews || [],
    followUps: facetResult?.followUps || [],
  };
}

module.exports = {
  getDashboardAnalytics,
};

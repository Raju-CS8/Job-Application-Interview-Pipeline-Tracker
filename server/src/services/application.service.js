const mongoose = require('mongoose');
const { Application } = require('../models/application.model');
const AppError = require('../utils/AppError');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}: ${id}`, 400);
  }
}

async function createApplication(userId, payload) {
  const initialStatus = payload.status || 'applied';
  const application = await Application.create({
    ...payload,
    user: userId,
    appliedDate: payload.appliedDate || new Date(),
    statusHistory: [
      {
        fromStatus: null,
        toStatus: initialStatus,
        changedAt: new Date(),
        note: 'Application created',
      },
    ],
  });

  return application;
}

async function listApplications(userId, query) {
  const {
    status,
    priority,
    workMode,
    source,
    search,
    sortBy = 'updatedAt',
    sortOrder = 'desc',
    page = 1,
    limit = 50,
  } = query;

  const filter = { user: userId };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (workMode) filter.workMode = workMode;
  if (source) filter.source = source;

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { company: regex },
      { role: regex },
      { location: regex },
      { notes: regex },
      { tags: regex },
      { resumeVersion: regex },
    ];
  }

  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: sortDirection, _id: -1 };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Application.find(filter).sort(sort).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getApplicationById(userId, id) {
  assertValidObjectId(id, 'application ID');
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) {
    throw new AppError('Application not found', 404);
  }
  return application;
}

async function updateApplication(userId, id, payload) {
  const application = await getApplicationById(userId, id);

  const nextSalaryMin =
    payload.salaryMin !== undefined ? payload.salaryMin : application.salaryMin;
  const nextSalaryMax =
    payload.salaryMax !== undefined ? payload.salaryMax : application.salaryMax;

  if (nextSalaryMin != null && nextSalaryMax != null && nextSalaryMax < nextSalaryMin) {
    throw new AppError(
      'Maximum salary must be greater than or equal to minimum salary',
      400
    );
  }

  const { statusNote, ...updates } = payload;

  if (updates.status && updates.status !== application.status) {
    application.statusHistory.push({
      fromStatus: application.status,
      toStatus: updates.status,
      changedAt: new Date(),
      note: statusNote || `Moved from ${application.status} to ${updates.status}`,
    });
  }

  Object.assign(application, updates);
  await application.save();

  return application;
}

async function updateApplicationStatus(userId, id, { status, note }) {
  const application = await getApplicationById(userId, id);

  if (application.status !== status) {
    application.statusHistory.push({
      fromStatus: application.status,
      toStatus: status,
      changedAt: new Date(),
      note: note || `Moved from ${application.status} to ${status}`,
    });
    application.status = status;
    await application.save();
  }

  return application;
}

async function deleteApplication(userId, id) {
  assertValidObjectId(id, 'application ID');
  const deleted = await Application.findOneAndDelete({ _id: id, user: userId });
  if (!deleted) {
    throw new AppError('Application not found', 404);
  }
  return deleted;
}

async function addInterviewRound(userId, applicationId, roundPayload) {
  const application = await getApplicationById(userId, applicationId);
  application.interviews.push(roundPayload);

  // Automatically promote early-stage applications to 'interview' when a round is scheduled
  if (['wishlist', 'applied', 'screening'].includes(application.status)) {
    const prevStatus = application.status;
    application.status = 'interview';
    application.statusHistory.push({
      fromStatus: prevStatus,
      toStatus: 'interview',
      changedAt: new Date(),
      note: `Interview scheduled: ${roundPayload.roundName}`,
    });
  }

  await application.save();
  return application;
}

async function updateInterviewRound(userId, applicationId, interviewId, updates) {
  assertValidObjectId(interviewId, 'interview ID');
  const application = await getApplicationById(userId, applicationId);

  const interview = application.interviews.id(interviewId);
  if (!interview) {
    throw new AppError('Interview round not found', 404);
  }

  Object.assign(interview, updates);
  await application.save();
  return application;
}

async function deleteInterviewRound(userId, applicationId, interviewId) {
  assertValidObjectId(interviewId, 'interview ID');
  const application = await getApplicationById(userId, applicationId);

  const interview = application.interviews.id(interviewId);
  if (!interview) {
    throw new AppError('Interview round not found', 404);
  }

  interview.deleteOne();
  await application.save();
  return application;
}

async function listAllInterviews(userId, { outcome } = {}) {
  const matchStage = {
    user: new mongoose.Types.ObjectId(userId),
    'interviews.0': { $exists: true },
  };

  const pipeline = [
    { $match: matchStage },
    { $unwind: '$interviews' },
  ];

  if (outcome) {
    pipeline.push({ $match: { 'interviews.outcome': outcome } });
  }

  pipeline.push(
    {
      $project: {
        _id: '$interviews._id',
        applicationId: '$_id',
        company: '$company',
        role: '$role',
        applicationStatus: '$status',
        roundName: '$interviews.roundName',
        scheduledAt: '$interviews.scheduledAt',
        durationMinutes: '$interviews.durationMinutes',
        interviewer: '$interviews.interviewer',
        meetingLink: '$interviews.meetingLink',
        outcome: '$interviews.outcome',
        notes: '$interviews.notes',
      },
    },
    { $sort: { scheduledAt: 1 } }
  );

  return Application.aggregate(pipeline);
}

module.exports = {
  createApplication,
  listApplications,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
  addInterviewRound,
  updateInterviewRound,
  deleteInterviewRound,
  listAllInterviews,
};

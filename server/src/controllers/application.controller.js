const asyncHandler = require('../utils/asyncHandler');
const applicationService = require('../services/application.service');

const create = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: { application },
  });
});

const list = asyncHandler(async (req, res) => {
  const result = await applicationService.listApplications(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getById = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(
    req.user._id,
    req.params.id
  );
  res.status(200).json({
    success: true,
    data: { application },
  });
});

const update = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplicationStatus(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Pipeline stage updated',
    data: { application },
  });
});

const remove = asyncHandler(async (req, res) => {
  await applicationService.deleteApplication(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});

const addInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.addInterviewRound(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(201).json({
    success: true,
    message: 'Interview round scheduled',
    data: { application },
  });
});

const updateInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.updateInterviewRound(
    req.user._id,
    req.params.id,
    req.params.interviewId,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Interview round updated',
    data: { application },
  });
});

const deleteInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.deleteInterviewRound(
    req.user._id,
    req.params.id,
    req.params.interviewId
  );
  res.status(200).json({
    success: true,
    message: 'Interview round removed',
    data: { application },
  });
});

const listInterviews = asyncHandler(async (req, res) => {
  const interviews = await applicationService.listAllInterviews(req.user._id, {
    outcome: req.query.outcome,
  });
  res.status(200).json({
    success: true,
    data: { interviews },
  });
});

module.exports = {
  create,
  list,
  getById,
  update,
  updateStatus,
  remove,
  addInterview,
  updateInterview,
  deleteInterview,
  listInterviews,
};

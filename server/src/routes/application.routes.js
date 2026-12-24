const express = require('express');
const applicationController = require('../controllers/application.controller');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  listApplicationsQuerySchema,
  createInterviewSchema,
  updateInterviewSchema,
} = require('../validators/application.validator');

const router = express.Router();

router.use(protect);

router.get('/interviews/all', applicationController.listInterviews);

router
  .route('/')
  .get(validate(listApplicationsQuerySchema, 'query'), applicationController.list)
  .post(validate(createApplicationSchema), applicationController.create);

router
  .route('/:id')
  .get(applicationController.getById)
  .put(validate(updateApplicationSchema), applicationController.update)
  .delete(applicationController.remove);

router.patch(
  '/:id/status',
  validate(updateStatusSchema),
  applicationController.updateStatus
);

router.post(
  '/:id/interviews',
  validate(createInterviewSchema),
  applicationController.addInterview
);

router
  .route('/:id/interviews/:interviewId')
  .patch(validate(updateInterviewSchema), applicationController.updateInterview)
  .delete(applicationController.deleteInterview);

module.exports = router;

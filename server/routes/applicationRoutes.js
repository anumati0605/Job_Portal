const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize, approvedEmployer } = require('../middleware/auth');
const c = require('../controllers/applicationController');

router.use(protect);

// Job seeker
router.get('/mine', authorize('jobseeker'), c.myApplications);
router.post('/:jobId', authorize('jobseeker'), [body('coverLetter').optional().isLength({ max: 3000 }).withMessage('Cover letter is too long')], validate, c.apply);
router.delete('/:id', authorize('jobseeker'), c.withdraw);

// Employer
router.get('/job/:jobId', authorize('employer'), approvedEmployer, c.jobApplicants);
router.patch(
  '/:id/status',
  authorize('employer'),
  approvedEmployer,
  [body('status').isIn(['applied', 'reviewed', 'shortlisted', 'rejected', 'hired']).withMessage('Invalid status')],
  validate,
  c.updateStatus
);
router.get('/:id/resume', authorize('employer'), approvedEmployer, c.downloadApplicantResume);

module.exports = router;

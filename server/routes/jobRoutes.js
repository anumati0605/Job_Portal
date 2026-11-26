const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize, approvedEmployer } = require('../middleware/auth');
const { listJobs, getJob, createJob, updateJob, deleteJob, myJobs } = require('../controllers/jobController');

const jobRules = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('jobType').isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']).withMessage('Choose a valid job type'),
  body('salaryMin').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Minimum salary must be a positive number'),
  body('salaryMax').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Maximum salary must be a positive number'),
  body('requirements').optional().isArray().withMessage('Requirements must be a list'),
  body('skills').optional().isArray().withMessage('Skills must be a list'),
];

router.get('/', listJobs);
router.get('/mine/list', protect, authorize('employer'), myJobs); // must come before /:id
router.get('/:id', getJob);
router.post('/', protect, authorize('employer'), approvedEmployer, jobRules, validate, createJob);
router.put('/:id', protect, authorize('employer', 'admin'), approvedEmployer, jobRules, validate, updateJob);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteJob);

module.exports = router;

const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/resumeController');

router.use(protect, authorize('jobseeker'));
router.get('/', c.getResume);
router.get('/from-profile', c.fromProfile);
router.get('/download', c.downloadResume);
router.put('/', c.saveResume);

module.exports = router;

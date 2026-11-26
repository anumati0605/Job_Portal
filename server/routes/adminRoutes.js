const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/adminController');
const { deleteJob } = require('../controllers/jobController');

router.use(protect, authorize('admin'));
router.get('/stats', c.stats);
router.get('/users', c.listUsers);
router.patch('/users/:id', c.updateUser);
router.delete('/users/:id', c.deleteUser);
router.get('/jobs', c.listJobs);
router.delete('/jobs/:id', deleteJob);

module.exports = router;

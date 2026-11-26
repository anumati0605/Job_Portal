const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { register, login, me } = require('../controllers/authController');

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
    body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isIn(['jobseeker', 'employer']).withMessage('Role must be jobseeker or employer'),
    body('companyName').if(body('role').equals('employer')).trim().notEmpty().withMessage('Company name is required'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(), body('password').notEmpty().withMessage('Password is required')],
  validate,
  login
);

router.get('/me', protect, me);

module.exports = router;

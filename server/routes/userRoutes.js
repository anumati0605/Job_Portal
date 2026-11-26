const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { updateProfile, changePassword } = require('../controllers/userController');

router.use(protect);
router.put('/profile', [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')], validate, updateProfile);
router.put(
  '/password',
  [body('currentPassword').notEmpty().withMessage('Current password is required'), body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')],
  validate,
  changePassword
);

module.exports = router;

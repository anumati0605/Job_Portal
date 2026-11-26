const User = require('../models/User');

// Creates the first admin account from environment variables if none exists
module.exports = async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const exists = await User.findOne({ role: 'admin' });
  if (exists) return;
  await User.create({ name: 'Administrator', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`Admin account created: ${ADMIN_EMAIL}`);
};

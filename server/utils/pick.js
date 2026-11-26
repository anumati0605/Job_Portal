// Returns a copy of obj containing only the listed keys (prevents mass assignment)
module.exports = (obj = {}, keys = []) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

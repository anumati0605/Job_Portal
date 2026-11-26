/** Error carrying an HTTP status, handled by middleware/error.js */
class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
module.exports = ApiError;

const bcrypt = require("bcryptjs");

const MIN_PASSWORD_LENGTH = 8;

// Returns why a password can't be used, or null.
function passwordProblem(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return `The password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  // bcrypt silently ignores everything past 72 bytes.
  if (bcrypt.truncates(password)) {
    return "The password is too long (72 bytes at most).";
  }

  return null;
}

const hashPassword = (password) => bcrypt.hashSync(password, 12);

module.exports = { MIN_PASSWORD_LENGTH, passwordProblem, hashPassword };

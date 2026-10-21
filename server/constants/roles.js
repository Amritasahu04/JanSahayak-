const ROLES = Object.freeze({
  CITIZEN: "citizen",
  ADMIN: "admin",
});

const ALLOWED_ROLES = [ROLES.CITIZEN, ROLES.ADMIN];

module.exports = { ROLES, ALLOWED_ROLES };

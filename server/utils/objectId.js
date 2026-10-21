const { ObjectId } = require("mongodb");
const ApiError = require("./ApiError");

function parseObjectId(value, label = "ID") {
  if (!ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
  return new ObjectId(value);
}

module.exports = { parseObjectId };

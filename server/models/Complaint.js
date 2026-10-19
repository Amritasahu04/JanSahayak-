const { ObjectId } = require("mongodb");

function createComplaint(data, userId = null) {
  return {
    title: data.title.trim(),
    description: data.description.trim(),

    category: data.category,

    location: {
      area: data.location.area.trim(),
      city: data.location.city.trim(),
      latitude: data.location.latitude,
      longitude: data.location.longitude,
    },

    status: "reported",

    priority: "normal",

    reportedBy: userId ? new ObjectId(userId) : null,

    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

module.exports = { createComplaint };
const { ObjectId } = require("mongodb");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/response");
const { COMPLAINTS_COLLECTION } = require("../models/Complaint");
const { COMPLAINT_CATEGORIES } = require("../constants/categories");
const { COMPLAINT_STATUSES, normalizeStatus } = require("../constants/complaintStatuses");
const { parseCoordinate } = require("../utils/complaintLocation");

const POINT_LIMIT = 500;
const ACTIVE_STATUSES = ["reported", "submitted", "acknowledged", "in_progress"];
const LOCATION_LABEL = /^[^\u0000-\u001f]{1,100}$/;

function optionalText(value, name, maxLength) {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > maxLength) {
    throw new ApiError(400, `Invalid ${name}`);
  }
  return value.trim();
}

function viewport(query) {
  const south = parseCoordinate(query.south, 90);
  const north = parseCoordinate(query.north, 90);
  const west = parseCoordinate(query.west, 180);
  const east = parseCoordinate(query.east, 180);
  const zoom = parseCoordinate(query.zoom, 19);
  if ([south, north, west, east, zoom].includes(null) ||
      north - south < 0.000001 || (west < east ? east - west : east + 360 - west) < 0.000001 ||
      west === east ||
      !Number.isInteger(zoom) || zoom < 0) {
    throw new ApiError(400, "Invalid map bounds or zoom");
  }
  return { south, north, west, east, zoom };
}

function mapFilter(query, bounds) {
  const { south, north, west, east } = bounds;
  // Scalar bounds match the map's rectangular viewport, including the date line.
  const filter = {
    "location.latitude": { $gte: south, $lte: north },
    $expr: { $and: [{ $isNumber: "$location.latitude" }, { $isNumber: "$location.longitude" }] },
  };
  const and = [];
  if (west < east) {
    filter["location.longitude"] = { $gte: west, $lte: east };
  } else {
    and.push({ $or: [
      { "location.longitude": { $gte: west, $lte: 180 } },
      { "location.longitude": { $gte: -180, $lte: east } },
    ] });
  }

  const category = optionalText(query.category, "category", 30);
  if (category) {
    if (!COMPLAINT_CATEGORIES.includes(category)) throw new ApiError(400, "Invalid category");
    filter.category = category;
  }

  const status = optionalText(query.status, "status", 30);
  if (status) {
    if (!COMPLAINT_STATUSES.includes(status)) throw new ApiError(400, "Invalid status");
    filter.status = status === "submitted" ? { $in: ["submitted", "reported"] } : status;
  }

  for (const field of ["area", "city"]) {
    const label = optionalText(query[field], field, 100);
    if (label) {
      if (!LOCATION_LABEL.test(label)) throw new ApiError(400, `Invalid ${field}`);
      filter[`location.${field}`] = label;
    }
  }

  const search = optionalText(query.search, "search", 80);
  for (const token of search ? search.split(/\s+/).slice(0, 8) : []) {
    const expression = new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const fields = ["title", "description", "location.area", "location.city", "category", "status"];
    const alternatives = fields.map((field) => ({ [field]: expression }));
    if (token.toLowerCase() === "submitted") alternatives.push({ status: "reported" });
    if (ObjectId.isValid(token)) alternatives.push({ _id: new ObjectId(token) });
    and.push({ $or: alternatives });
  }
  if (and.length) filter.$and = and;
  return filter;
}

function totals() {
  return {
    total: { $sum: 1 },
    active: { $sum: { $cond: [{ $in: ["$status", ACTIVE_STATUSES] }, 1, 0] } },
    resolved: { $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] } },
  };
}

function cellPipeline({ south, north, west, east }) {
  const longitude = west < east ? "$location.longitude" : {
    $cond: [
      { $lt: ["$location.longitude", west] },
      { $add: ["$location.longitude", 360] },
      "$location.longitude",
    ],
  };
  const longitudeWidth = (west < east ? east - west : east + 360 - west) / 12;
  const latitudeHeight = (north - south) / 12;
  const bucket = (value, origin, step) => ({
    $min: [11, { $floor: { $divide: [{ $subtract: [value, origin] }, step] } }],
  });
  return [
    { $group: {
      _id: {
        x: bucket(longitude, west, longitudeWidth),
        y: bucket("$location.latitude", south, latitudeHeight),
      },
      count: { $sum: 1 },
      latitude: { $avg: "$location.latitude" },
      longitude: { $avg: longitude },
    } },
    { $project: {
      _id: 0,
      id: { $concat: [{ $toString: "$_id.x" }, "-", { $toString: "$_id.y" }] },
      count: 1,
      latitude: 1,
      longitude: { $cond: [{ $gt: ["$longitude", 180] }, { $subtract: ["$longitude", 360] }, "$longitude"] },
    } },
  ];
}

function areaPipeline() {
  return [
    { $group: {
      _id: {
        area: { $ifNull: ["$location.area", ""] },
        city: { $ifNull: ["$location.city", ""] },
        category: "$category",
      },
      ...totals(),
    } },
    { $sort: { total: -1, "_id.category": 1 } },
    { $group: {
      _id: { area: "$_id.area", city: "$_id.city" },
      topCategory: { $first: "$_id.category" },
      total: { $sum: "$total" },
      active: { $sum: "$active" },
      resolved: { $sum: "$resolved" },
    } },
    { $sort: { total: -1, "_id.city": 1, "_id.area": 1 } },
    { $limit: 25 },
    { $project: {
      _id: 0,
      area: "$_id.area",
      city: "$_id.city",
      total: 1,
      active: 1,
      resolved: 1,
      topCategory: 1,
    } },
  ];
}

async function listMapComplaints(req, res) {
  const bounds = viewport(req.query);
  const filter = mapFilter(req.query, bounds);
  const collection = req.app.locals.db.collection(COMPLAINTS_COLLECTION);
  const facets = {
    summary: [
      { $group: {
        _id: { city: { $ifNull: ["$location.city", ""] }, area: { $ifNull: ["$location.area", ""] } },
        ...totals(),
      } },
      { $group: {
        _id: null,
        total: { $sum: "$total" },
        active: { $sum: "$active" },
        resolved: { $sum: "$resolved" },
        areas: { $sum: { $cond: [{ $eq: ["$_id.area", ""] }, 0, 1] } },
      } },
      { $project: { _id: 0 } },
    ],
    areas: areaPipeline(),
    cells: cellPipeline(bounds),
  };
  if (bounds.zoom >= 11) {
    facets.points = [
      { $sort: { createdAt: -1, _id: -1 } },
      { $limit: POINT_LIMIT },
      { $project: {
        _id: 0,
        id: { $toString: "$_id" },
        title: 1,
        category: 1,
        status: 1,
        location: 1,
      } },
    ];
  }
  const [result = { summary: [], areas: [], points: [], cells: [] }] = await collection.aggregate([
    { $match: filter },
    { $project: {
      title: 1, category: 1, status: 1, createdAt: 1,
      "location.area": 1, "location.city": 1, "location.latitude": 1, "location.longitude": 1,
    } },
    { $facet: facets },
  ], { maxTimeMS: 5000 }).toArray();

  const summary = result.summary[0] || { total: 0, active: 0, resolved: 0, areas: 0 };
  const grouped = bounds.zoom < 11 || summary.total > POINT_LIMIT;
  res.set("Cache-Control", "private, no-store");
  sendSuccess(res, 200, {
    summary,
    mode: grouped ? "cells" : "points",
    points: grouped ? [] : result.points.map((point) => ({ ...point, status: normalizeStatus(point.status) })),
    cells: grouped ? result.cells : [],
    areas: result.areas,
  });
}

module.exports = { listMapComplaints };

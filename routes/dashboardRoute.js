const express = require("express");
const router = express.Router();
const db = require("../Config/db");

const { getStats, getTasks } = require("../Controller/dashboard");

router.get("/stats", getStats);
router.get("/tasks", getTasks);
exports = module.exports = router;

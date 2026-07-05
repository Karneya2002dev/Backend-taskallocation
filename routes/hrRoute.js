// routes/hr.js
const router = require("express").Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// CREATE USER (ONLY HR)
router.post("/create-user", auth, role("HR"), async (req, res) => {
  const { name, email, password, role: userRole } = req.body;

  if (userRole === "HR")
    return res.status(403).json("Cannot create HR");

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)",
    [name, email, hash, userRole],
    () => res.json("User Created")
  );
});

// CREATE TEAM
router.post("/create-team", auth, role("HR"), (req, res) => {
  const { name, tl_id, members } = req.body;

  db.query("INSERT INTO teams SET ?", { name, tl_id }, (err, result) => {
    const teamId = result.insertId;

    members.forEach(emp => {
      db.query("INSERT INTO team_members SET ?", {
        team_id: teamId,
        employee_id: emp
      });
    });

    res.json("Team Created");
  });
});

module.exports = router;
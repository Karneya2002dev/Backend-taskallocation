// const express = require("express");
// const router = express.Router();
// const { login } = require("../Controller/authControllers");
// const db = require("../Config/db");

// router.post("/login", login);

// router.post("/register", (req, res) => {
//   const { name, email, password, role } = req.body;

//   db.query(
//     "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
//     [name, email, password, role],
//     (err) => {
//       if (err) return res.status(500).send("Register error");
//       res.send("Registered");
//     }
//   );
// });





// module.exports = router;


const express = require("express");
const router = express.Router();
const { login, register, updateRole } = require("../Controller/authControllers");

router.post("/login", login);
router.post("/register", register);
router.put("/update-role", updateRole);   // ← new endpoint

module.exports = router;
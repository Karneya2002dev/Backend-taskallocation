const express = require("express");
const router = express.Router();

const db = require("../Config/db");
const auth = require("../middleware/auth");

const multer = require("multer");

// ================= FILE UPLOAD CONFIG =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });


// =====================================================
// 📌 1. GET MY TASKS (Employee)
// =====================================================
router.get("/tasks", auth, (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT 
      t.id,
      t.title,
      t.description,
      t.week_no,
      t.deadline,
      ta.status
    FROM tasks t
    JOIN task_assignments ta ON t.id = ta.task_id
    WHERE ta.employee_id = ?
    ORDER BY t.deadline ASC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});


// =====================================================
// 📌 2. UPDATE TASK STATUS
// =====================================================
router.put("/task/status", auth, (req, res) => {
  const { task_id, status } = req.body;
  const userId = req.user.id;

  // Validate status
  const validStatus = ["PENDING", "IN_PROGRESS", "COMPLETED"];
  if (!validStatus.includes(status)) {
    return res.status(400).json("Invalid status");
  }

  const query = `
    UPDATE task_assignments 
    SET status = ?
    WHERE task_id = ? AND employee_id = ?
  `;

  db.query(query, [status, task_id, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json("Task not found or not assigned to you");
    }

    res.json("Task status updated");
  });
});


// =====================================================
// 📌 3. UPLOAD WEEKLY REPORT (PDF)
// =====================================================
router.post("/report/upload", auth, upload.single("file"), (req, res) => {
  const userId = req.user.id;
  const { week_no } = req.body;

  if (!req.file) {
    return res.status(400).json("No file uploaded");
  }

  const query = `
    INSERT INTO reports (user_id, week_no, file_url, status)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    query,
    [userId, week_no, req.file.filename, "SUBMITTED"],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({
        message: "Report uploaded successfully",
        file: req.file.filename
      });
    }
  );
});


// =====================================================
// 📌 4. GET MY REPORTS
// =====================================================
router.get("/reports", auth, (req, res) => {
  const userId = req.user.id;

  db.query(
    "SELECT * FROM reports WHERE user_id=? ORDER BY week_no DESC",
    [userId],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results);
    }
  );
});


module.exports = router;
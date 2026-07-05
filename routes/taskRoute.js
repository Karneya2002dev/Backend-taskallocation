const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// ✅ CREATE TASK WITH STATUS
router.post("/create", auth, role("HR", "TL"), (req, res) => {
 console.log("👉 FULL BODY:", req.body); 
  const {
  title,
  description,
  week_no,
  deadline,
  start_date,   // ✅ ADD
  end_date,     // ✅ ADD
  assignment_type,
assignee,
  team_id
} = req.body;


  if (!title || !description) {
    return res.status(400).json({ message: "Title & Description required" });
  }


    const taskData = {
  title,
  description,
  week_no,
  deadline,
  start_date,   // ✅ ADD
  end_date,     // ✅ ADD
  assignment_type,
  team_id: team_id || null,
  created_by: req.user.id
};

  db.query("INSERT INTO tasks SET ?", taskData, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Task creation failed" });
    }

    const taskId = result.insertId;

    let assignments = [];

    // ✅ SINGLE
    if (assignment_type === "SINGLE" && employees.length > 0) {
      assignments.push([taskId, employees[0], "Pending"]);
    }

    // ✅ MULTIPLE
    if (assignment_type === "MULTIPLE" && employees.length > 0) {
      employees.forEach(emp => {
        assignments.push([taskId, emp, "Pending"]);
      });
    }

    // ✅ TEAM
    if (assignment_type === "TEAM" && team_id) {
      db.query(
        "SELECT employee_id FROM team_members WHERE team_id=?",
        [team_id],
        (err2, members) => {
          if (err2) {
            console.error(err2);
            return res.status(500).json({ message: "Team fetch failed" });
          }

          members.forEach(m => {
            assignments.push([taskId, m.employee_id, "Pending"]);
          });

          insertAssignments(assignments, res, taskId);
        }
      );
      return; // ⛔ important to stop further execution
    }

    // ✅ Insert for SINGLE / MULTIPLE
    insertAssignments(assignments, res, taskId);
  });
});


// ✅ COMMON FUNCTION
function insertAssignments(assignments, res, taskId) {
  if (assignments.length === 0) {
    return res.json({ message: "Task created (no assignments)", taskId });
  }

  db.query(
    "INSERT INTO task_assignments (task_id, employee_id, status) VALUES ?",
    [assignments],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Assignment failed" });
      }

      res.json({
        message: "Task created successfully ✅",
        taskId,
        totalAssigned: assignments.length
      });
    }
  );
}


// GET MY TASKS
router.get("/my", auth, (req, res) => {
  db.query(
    `SELECT 
        t.*, 
        ta.status 
     FROM tasks t
     JOIN task_assignments ta 
        ON t.id = ta.task_id
     WHERE ta.employee_id = ?`,
    [req.user.id],
    (err, data) => {
      if (err) return res.status(500).json(err);
      res.json(data);
    }
  );
});


// UPDATE STATUS
router.put("/status/:taskId", auth, (req, res) => {
  const { status } = req.body;
  const { taskId } = req.params;

  db.query(
    `UPDATE task_assignments 
     SET status=? 
     WHERE task_id=? AND employee_id=?`,
    [status, taskId, req.user.id],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Status updated ✅" });
    }
  );
});

module.exports = router;
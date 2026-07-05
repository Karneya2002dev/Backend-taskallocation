// const db = require("../config/db");

// // GET DASHBOARD STATS
// exports.getStats = (req, res) => {
//   const statsQuery = `
//     SELECT 
//       (SELECT COUNT(*) FROM users) AS totalUsers,
//       (SELECT COUNT(*) FROM teams) AS totalTeams,
//       (SELECT COUNT(*) FROM tasks) AS totalTasks,
//       (SELECT COUNT(*) FROM tasks WHERE status='Completed') AS completedTasks
//   `;

//   db.query(statsQuery, (err, data) => {
//     if (err) return res.status(500).json(err);
//     res.json(data[0]);
//   });
// };

// // GET RECENT TASKS
// exports.getTasks = (req, res) => {
//   const q = `
//     SELECT id, title, assignmentType, status, WEEK(created_at) as week
//     FROM tasks
//     ORDER BY created_at DESC
//     LIMIT 10
//   `;

//   db.query(q, (err, data) => {
//     if (err) return res.status(500).json(err);

//     const formatted = data.map(t => ({
//       name: t.title,
//       type: t.assignmentType,
//       week: `W${t.week}`,
//       status: t.status
//     }));

//     res.json(formatted);
//   });
// };

 const db = require("../Config/db");

/* =========================
   GET DASHBOARD STATS
========================= */
exports.getStats = (req, res) => {
  const statsQuery = `
    SELECT 
      (SELECT COUNT(*) FROM users) AS totalUsers,
      (SELECT COUNT(*) FROM teams) AS totalTeams,
      (SELECT COUNT(*) FROM tasks) AS totalTasks,
      (SELECT COUNT(*) FROM tasks WHERE status='Completed') AS completedTasks,
      (SELECT COALESCE(AVG(progress),0) FROM tasks) AS avgProgress
  `;

  db.query(statsQuery, (err, data) => {
    if (err) return res.status(500).json(err);

    const row = data[0];

    const completionRate =
      row.totalTasks > 0
        ? Math.round((row.completedTasks / row.totalTasks) * 100)
        : 0;

    res.json({
      ...row,
      completionRate,
      avgProgress: Math.round(row.avgProgress),
    });
  });
};

/* =========================
   GET TASKS
========================= */
exports.getTasks = (req, res) => {
  const sql = "SELECT * FROM tasks";

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(results);
  });
};
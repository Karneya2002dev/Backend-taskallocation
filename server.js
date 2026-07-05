// const express = require("express");
//   const cors = require("cors");
//   require("dotenv").config();
//   const db = require("./Config/db");
//   const authRoutes = require("./routes/authRoute");
//   const dashboardRoutes = require("./routes/dashboardRoute");
//   const nodemailer = require("nodemailer");
//   const bcrypt = require("bcryptjs");


//   const {
//   isWorkingDay,
//   countWorkingDays,
//   getKpiRating,
//   calcDailyProgress,
//   calcWeeklyPerformance,
//   calcMonthlyPerformance,
//   getMonthWeeks,
// } = require("./Utility/performanceUtility");
 



//   const app = express();

//   app.use(cors());
//   app.use(express.json());


//   // ✅ GENERATE EMP / TL ID
//  const generateId = (role, id) => {
//   const paddedId = String(id).padStart(4, "0"); // always 4 digits

//   if (role === "TL") return `TL${paddedId}`;
//   if (role === "EMPLOYEE") return `EMP${paddedId}`;
//   if (role === "HR") return `HR${paddedId}`;

//   return `USR${paddedId}`; // fallback safety
// };

//   app.use("/auth", authRoutes);
//   console.log("dashboardRoutes:", dashboardRoutes);
//   app.use("/dashboard", dashboardRoutes);



  
//   const generateRandomPassword = () => {
//     const chars =
//       "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#";
    
//     let password = "";

//     for (let i = 0; i < 8; i++) {
//       password += chars.charAt(
//         Math.floor(Math.random() * chars.length)
//       );
//     }

//     return password;
//   };

//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASS,
//     },
//   });

// app.post('/users', async (req, res) => {

//   const { name, email, role, designation } = req.body;

//   console.log("Incoming:", req.body);

//   try {

//     // =========================================
//     // GENERATE PASSWORD (plain text — no bcrypt)
//     // =========================================
//     const rawPassword = generateRandomPassword();

//     // =========================================
//     // PREFIX
//     // =========================================
//     const prefix =
//       role === "TL"
//         ? "TL"
//         : role === "HR"
//         ? "HR"
//         : "EMP";

//     // =========================================
//     // GET EXISTING IDs
//     // =========================================
//     const getIdsSql = `
//       SELECT empId
//       FROM users
//       WHERE role = ?
//       ORDER BY empId ASC
//     `;

//     db.query(getIdsSql, [role], (err, idResult) => {

//       if (err) {
//         console.log(err);
//         return res.status(500).json({ message: "ID fetch failed" });
//       }

//       // =====================================
//       // FIND NEXT AVAILABLE NUMBER
//       // =====================================
//       let usedNumbers = [];

//       idResult.forEach((item) => {
//         const num = parseInt(item.empId.replace(prefix, ""));
//         if (!isNaN(num)) usedNumbers.push(num);
//       });

//       let nextNumber = 1;
//       while (usedNumbers.includes(nextNumber)) {
//         nextNumber++;
//       }

//       // =====================================
//       // GENERATE EMP ID
//       // =====================================
//       const empId = prefix + String(nextNumber).padStart(3, "0");

//       // =====================================
//       // INSERT USER — password saved as plain text
//       // =====================================
//       const insertSql = `
//         INSERT INTO users
//         (empId, name, email, role, designation, password)
//         VALUES (?, ?, ?, ?, ?, ?)
//       `;

//       db.query(
//         insertSql,
//         [empId, name, email, role, designation, rawPassword], // ✅ rawPassword, not hashedPassword
//         async (err2) => {

//           if (err2) {
//             console.error("INSERT ERROR:", err2);
//             return res.status(500).json({
//               message:
//                 err2.code === "ER_DUP_ENTRY"
//                   ? "Email already exists"
//                   : "Insert failed",
//             });
//           }

//           // =================================
//           // SEND EMAIL
//           // =================================
//           const mailOptions = {
//             from: process.env.EMAIL_USER,
//             to: email,
//             subject: "Your Account Credentials",
//             html: `
//               <div style="font-family:sans-serif;padding:20px">
//                 <h2>Hello ${name} 👋</h2>
//                 <p>Your account has been created successfully.</p>
//                 <div style="background:#f4f4f4;padding:15px;border-radius:10px;margin-top:10px;">
//                   <p><b>Employee ID:</b> ${empId}</p>
//                   <p><b>Role:</b> ${role}</p>
//                   <p><b>Designation:</b> ${designation}</p>
//                   <p><b>Email:</b> ${email}</p>
//                   <p><b>Password:</b> ${rawPassword}</p>
//                 </div>
//               </div>
//             `,
//           };

//           try {
//             await transporter.sendMail(mailOptions);
//             console.log("✅ Email sent");
//           } catch (mailErr) {
//             console.error("MAIL ERROR:", mailErr);
//           }

//           // =================================
//           // RESPONSE
//           // =================================
//           res.json({
//             message: "User created successfully",
//             empId,
//             generatedPassword: rawPassword, // ✅ returned to frontend for display
//           });

//         }
//       );

//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Server Error" });
//   }

// });

// const generateEmpId = (role) => {
//   return new Promise((resolve, reject) => {
//     const prefix = role === "TL" ? "TL" : "EMP";

//     const sql = `
//       SELECT empId 
//       FROM users 
//       WHERE empId LIKE ?
//       ORDER BY id DESC
//       LIMIT 1
//     `;

//     db.query(sql, [`${prefix}-%`], (err, result) => {
//       if (err) return reject(err);

//       let newNumber = 1;

//       if (result && result.length > 0 && result[0].empId) {
//         const parts = result[0].empId.split("-");

//         if (parts.length === 2 && !isNaN(parts[1])) {
//           newNumber = parseInt(parts[1]) + 1;
//         }
//       }

//       const newEmpId = `${prefix}-${String(newNumber).padStart(3, "0")}`;
//       resolve(newEmpId);
//     });
//   });
// };

//   // ✅ GET USERS
//   app.get('/users', (req, res) => {
//     db.query('SELECT * FROM users', (err, result) => {
//       if (err) return res.send(err);
//       res.send(result);
//     });
//   });

//   app.get('/users', (req, res) => {
//   db.query(
//     "SELECT * FROM users WHERE role != 'HR'", // ❗ KEY CHANGE
//     (err, result) => {
//       if (err) return res.send(err);
//       res.send(result);
//     }
//   );
// });

//   // ✅ UPDATE ROLE
// app.put("/users/:empId", (req, res) => {

//   const oldEmpId = req.params.empId;

//   const {
//     name,
//     email,
//     designation,
//     role,
//   } = req.body;

//   // =========================================
//   // GET CURRENT USER
//   // =========================================
//   const getUserSql = `
//     SELECT *
//     FROM users
//     WHERE empId = ?
//   `;

//   db.query(getUserSql, [oldEmpId], (err, userResult) => {

//     if (err) {

//       console.log(err);

//       return res.status(500).json({
//         message: "Fetch user failed",
//       });

//     }

//     if (userResult.length === 0) {

//       return res.status(404).json({
//         message: "User not found",
//       });

//     }

//     const currentUser = userResult[0];

//     const oldRole = currentUser.role;

//     // =========================================
//     // SAME ROLE => NORMAL UPDATE
//     // =========================================
//     if (oldRole === role) {

//       const updateSql = `
//         UPDATE users
//         SET
//           name = ?,
//           email = ?,
//           designation = ?,
//           role = ?
//         WHERE empId = ?
//       `;

//       db.query(
//         updateSql,
//         [
//           name,
//           email,
//           designation,
//           role,
//           oldEmpId,
//         ],
//         (err2) => {

//           if (err2) {

//             console.log(err2);

//             return res.status(500).json({
//               message: "Update failed",
//             });

//           }

//           return res.json({
//             message: "User updated successfully",
//             newEmpId: oldEmpId,
//           });

//         }
//       );

//     }

//     // =========================================
//     // ROLE CHANGED
//     // =========================================
//     else {

//       // =====================================
//       // PREFIX
//       // =====================================
//       const prefix =
//         role === "TL"
//           ? "TL"
//           : "EMP";

//       // =====================================
//       // GET EXISTING IDS
//       // =====================================
//       const getIdsSql = `
//         SELECT empId
//         FROM users
//         WHERE role = ?
//       `;

//       db.query(getIdsSql, [role], (err3, idResult) => {

//         if (err3) {

//           console.log(err3);

//           return res.status(500).json({
//             message: "ID generation failed",
//           });

//         }

//         // =================================
//         // EXTRACT USED NUMBERS
//         // =================================
//         let usedNumbers = [];

//         idResult.forEach((item) => {

//           const id = item.empId;

//           // TL001 -> 1
//           // EMP003 -> 3
//           const number = parseInt(
//             id.replace(prefix, "")
//           );

//           if (!isNaN(number)) {
//             usedNumbers.push(number);
//           }

//         });

//         // =================================
//         // FIND NEXT AVAILABLE NUMBER
//         // =================================
//         let nextNumber = 1;

//         while (
//           usedNumbers.includes(nextNumber)
//         ) {
//           nextNumber++;
//         }

//         // =================================
//         // GENERATE NEW EMP ID
//         // =================================
//         const newEmpId =
//           prefix +
//           String(nextNumber).padStart(3, "0");

//         // =================================
//         // UPDATE USER
//         // =================================
//         const updateSql = `
//           UPDATE users
//           SET
//             empId = ?,
//             name = ?,
//             email = ?,
//             designation = ?,
//             role = ?
//           WHERE empId = ?
//         `;

//         db.query(
//           updateSql,
//           [
//             newEmpId,
//             name,
//             email,
//             designation,
//             role,
//             oldEmpId,
//           ],
//           (err4) => {

//             if (err4) {

//               console.log(err4);

//               return res.status(500).json({
//                 message: "Update failed",
//               });

//             }

//             return res.json({
//               message: "User updated successfully",
//               newEmpId,
//             });

//           }
//         );

//       });

//     }

//   });

// });
//   // ✅ DELETE
//   app.delete('/users/:id', (req, res) => {
//     const { id } = req.params;

//     db.query('DELETE FROM users WHERE id=?', [id], (err) => {
//       if (err) return res.send(err);
//       res.send('Deleted');
//     });
//   });



  


// // =====================================================
// // CREATE TEAM
// // =====================================================


// app.post("/teams", (req, res) => {

//   const { name, leader, members } = req.body;

//   // =====================================================
//   // VALIDATION
//   // =====================================================
//   if (!name || !leader) {

//     return res.status(400).json({
//       message: "Team name and leader are required",
//     });

//   }

//   // =====================================================
//   // GET LAST TEAM CODE
//   // =====================================================
//   const getLastCodeSql = `
//     SELECT team_code
//     FROM teams
//     WHERE team_code IS NOT NULL
//     AND team_code != ''
//     ORDER BY id DESC
//     LIMIT 1
//   `;

//   db.query(getLastCodeSql, (codeErr, codeResult) => {

//     if (codeErr) {

//       console.log("CODE FETCH ERROR:", codeErr);

//       return res.status(500).json({
//         message: "Team code generation failed",
//       });

//     }

//     // =====================================================
//     // GENERATE NEXT TEAM CODE
//     // =====================================================
//     let nextNumber = 1;

//     if (codeResult.length > 0) {

//       const lastCode =
//         codeResult[0].team_code;

//       if (lastCode) {

//         const numericPart = parseInt(
//           lastCode.replace("TEAM", "")
//         );

//         if (!isNaN(numericPart)) {
//           nextNumber = numericPart + 1;
//         }

//       }

//     }

//     const teamCode =
//       "TEAM" +
//       String(nextNumber).padStart(3, "0");

//     // =====================================================
//     // CHECK DUPLICATE TEAM CODE
//     // =====================================================
//     const checkSql = `
//       SELECT id
//       FROM teams
//       WHERE team_code = ?
//     `;

//     db.query(
//       checkSql,
//       [teamCode],
//       (checkErr, checkResult) => {

//         if (checkErr) {

//           console.log("CHECK ERROR:", checkErr);

//           return res.status(500).json({
//             message: "Duplicate check failed",
//           });

//         }

//         // =====================================================
//         // IF EXISTS -> GENERATE NEXT
//         // =====================================================
//         if (checkResult.length > 0) {

//           return res.status(400).json({
//             message:
//               "Generated team code already exists",
//           });

//         }

//         // =====================================================
//         // INSERT TEAM
//         // =====================================================
//         const insertSql = `
//           INSERT INTO teams
//           (
//             name,
//             team_code,
//             leader_empId
//           )
//           VALUES (?, ?, ?)
//         `;

//         db.query(
//           insertSql,
//           [
//             name,
//             teamCode,
//             leader,
//           ],
//           (err, result) => {

//             if (err) {

//               console.log(
//                 "TEAM INSERT ERROR:",
//                 err
//               );

//               return res.status(500).json({
//                 message: "Team insert failed",
//               });

//             }

//             const teamId = result.insertId;

//             // =====================================================
//             // NO MEMBERS
//             // =====================================================
//             if (
//               !members ||
//               members.length === 0
//             ) {

//               return res.json({
//                 message:
//                   "Team created successfully ✅",
//                 teamCode,
//               });

//             }

//             // =====================================================
//             // REMOVE DUPLICATES
//             // =====================================================
//             const uniqueMembers =
//               [...new Set(members)];

//             // =====================================================
//             // INSERT MEMBERS
//             // =====================================================
//             const values =
//               uniqueMembers.map((empId) => [
//                 teamId,
//                 empId,
//               ]);

//             db.query(
//               `
//                 INSERT INTO team_members
//                 (
//                   team_id,
//                   member_empId
//                 )
//                 VALUES ?
//               `,
//               [values],
//               (err2) => {

//                 if (err2) {

//                   console.log(
//                     "MEMBER INSERT ERROR:",
//                     err2
//                   );

//                   return res.status(500).json({
//                     message:
//                       "Members insert failed",
//                   });

//                 }

//                 res.json({
//                   message:
//                     "Team created successfully ✅",
//                   teamCode,
//                 });

//               }
//             );

//           }
//         );

//       }
//     );

//   });

// });



// // =====================================================
// // GET ALL TEAMS
// // =====================================================
// app.get("/teams", (req, res) => {

//   const sql = `
//     SELECT
//       t.id,
//       t.name,
//       t.team_code,
//       t.leader_empId,

//       u.name AS leaderName,

//       tm.member_empId,
//       m.name AS memberName

//     FROM teams t

//     LEFT JOIN users u
//       ON t.leader_empId = u.empId

//     LEFT JOIN team_members tm
//       ON t.id = tm.team_id

//     LEFT JOIN users m
//       ON tm.member_empId = m.empId

//     ORDER BY t.id DESC
//   `;

//   db.query(sql, (err, results) => {

//     if (err) {

//       console.log("GET TEAM ERROR:", err);

//       return res.status(500).json({
//         message: "Fetch failed",
//       });

//     }

//     const map = {};

//     results.forEach((row) => {

//       if (!map[row.id]) {

//         map[row.id] = {

//           id: row.id,
//           name: row.name,
//           team_code: row.team_code,

//           leader_empId:
//             row.leader_empId,

//           leaderName:
//             row.leaderName,

//           members: [],

//         };

//       }

//       // =====================================================
//       // ADD MEMBERS
//       // =====================================================
//       if (row.member_empId) {

//         const alreadyExists =
//           map[row.id].members.some(
//             (m) =>
//               m.empId ===
//               row.member_empId
//           );

//         if (!alreadyExists) {

//           map[row.id].members.push({
//             empId:
//               row.member_empId,

//             name:
//               row.memberName,
//           });

//         }

//       }

//     });

//     res.json(Object.values(map));

//   });

// });



// // =====================================================
// // UPDATE TEAM
// // =====================================================
// app.put("/teams/:id", (req, res) => {

//   const teamId = req.params.id;

//   const {
//     name,
//     leader,
//     members,
//   } = req.body;

//   // =====================================================
//   // UPDATE TEAM
//   // =====================================================
//   const updateSql = `
//     UPDATE teams
//     SET
//       name = ?,
//       leader_empId = ?
//     WHERE id = ?
//   `;

//   db.query(
//     updateSql,
//     [
//       name,
//       leader,
//       teamId,
//     ],
//     (err) => {

//       if (err) {

//         console.log(
//           "UPDATE TEAM ERROR:",
//           err
//         );

//         return res.status(500).json({
//           message: "Update failed",
//         });

//       }

//       // =====================================================
//       // DELETE OLD MEMBERS
//       // =====================================================
//       db.query(
//         `
//           DELETE FROM team_members
//           WHERE team_id = ?
//         `,
//         [teamId],
//         (err2) => {

//           if (err2) {

//             console.log(
//               "DELETE MEMBERS ERROR:",
//               err2
//             );

//             return res.status(500).json({
//               message:
//                 "Delete members failed",
//             });

//           }

//           // =====================================================
//           // NO MEMBERS
//           // =====================================================
//           if (
//             !members ||
//             members.length === 0
//           ) {

//             return res.json({
//               message:
//                 "Team updated successfully ✅",
//             });

//           }

//           // =====================================================
//           // REMOVE DUPLICATE MEMBERS
//           // =====================================================
//           const uniqueMembers =
//             [...new Set(members)];

//           // =====================================================
//           // INSERT MEMBERS
//           // =====================================================
//           const values =
//             uniqueMembers.map((empId) => [
//               teamId,
//               empId,
//             ]);

//           db.query(
//             `
//               INSERT INTO team_members
//               (
//                 team_id,
//                 member_empId
//               )
//               VALUES ?
//             `,
//             [values],
//             (err3) => {

//               if (err3) {

//                 console.log(
//                   "INSERT MEMBERS ERROR:",
//                   err3
//                 );

//                 return res.status(500).json({
//                   message:
//                     "Insert members failed",
//                 });

//               }

//               res.json({
//                 message:
//                   "Team updated successfully ✅",
//               });

//             }
//           );

//         }
//       );

//     }
//   );

// });



// // =====================================================
// // DELETE TEAM
// // =====================================================
// app.delete("/teams/:id", (req, res) => {

//   const teamId = req.params.id;

//   // =====================================================
//   // DELETE TEAM MEMBERS
//   // =====================================================
//   db.query(
//     `
//       DELETE FROM team_members
//       WHERE team_id = ?
//     `,
//     [teamId],
//     (err) => {

//       if (err) {

//         console.log(
//           "DELETE MEMBERS ERROR:",
//           err
//         );

//         return res.status(500).json({
//           message:
//             "Delete members failed",
//         });

//       }

//       // =====================================================
//       // DELETE TEAM
//       // =====================================================
//       db.query(
//         `
//           DELETE FROM teams
//           WHERE id = ?
//         `,
//         [teamId],
//         (err2) => {

//           if (err2) {

//             console.log(
//               "DELETE TEAM ERROR:",
//               err2
//             );

//             return res.status(500).json({
//               message:
//                 "Delete team failed",
//             });

//           }

//           res.json({
//             message:
//               "Team deleted successfully ✅",
//           });

//         }
//       );

//     }
//   );

// });




//   app.post("/teams", (req, res) => {
//     const { name, leader, members } = req.body;

//     // ✅ VALIDATION (VERY IMPORTANT)
//     if (!name || !leader) {
//       return res.status(400).json({
//         message: "Team name and leader are required",
//       });
//     }

//     const sql = "INSERT INTO teams (name, leader_empId) VALUES (?, ?)";

//     db.query(sql, [name, leader], (err, result) => {
//       if (err) {
//         console.error("TEAM INSERT ERROR:", err);
//         return res.status(500).json({
//           message: "Team insert failed",
//           error: err.sqlMessage,
//         });
//       }

//       const teamId = result.insertId;

//       // ✅ FIX: ensure members is array & remove invalid values
//       const validMembers = Array.isArray(members)
//         ? members.filter((m) => m !== null && m !== undefined && m !== "")
//         : [];

//       // ✅ If no members → stop here
//       if (validMembers.length === 0) {
//         return res.json({
//           message: "Team created (no members)",
//           teamId,
//         });
//       }

//       // ✅ prepare bulk insert
//       const values = validMembers.map((empId) => [teamId, empId]);

//       db.query(
//         "INSERT INTO team_members (team_id, member_empId) VALUES ?",
//         [values],
//         (err2) => {
//           if (err2) {
//             console.error("MEMBER INSERT ERROR:", err2);
//             return res.status(500).json({
//               message: "Members insert failed",
//               error: err2.sqlMessage,
//             });
//           }

//           res.json({
//             message: "Team created successfully ✅",
//             teamId,
//             members: validMembers,
//           });
//         }
//       );
//     });
//   });



//   // Wroking code 
// // app.post("/tasks/create", (req, res) => {

// //   const {
// //     title,
// //     description,
// //     startDate,
// //     endDate,
// //     priority,
// //     assignmentType,
// //     assignee,
// //     team_id,
// //     created_by,
// //     assigned_by,
// //     assignment_level
// //   } = req.body;

// //   if (!title || !description) {
// //     return res
// //       .status(400)
// //       .send("Title and Description required");
// //   }

// //   // Convert assignee array into JSON string
// //   // Example: ["TL001"]
// //   const assigneeJson = JSON.stringify(assignee || []);

// //   // STEP 1: Get last task id
// //   const getLastId =
// //     `SELECT id FROM tasks ORDER BY id DESC LIMIT 1`;

// //   db.query(getLastId, (err, result) => {

// //     if (err) {
// //       console.log(err);
// //       return res.status(500).send(err);
// //     }

// //     let nextId = 1;

// //     if (result.length > 0) {
// //       nextId = result[0].id + 1;
// //     }

// //     const taskCode =
// //       `TASK${String(nextId).padStart(3, "0")}`;

// //     // STEP 2: Insert task
// //     const sql = `
// //       INSERT INTO tasks (
// //         id,
// //         task_code,
// //         title,
// //         description,
// //         start_date,
// //         end_date,
// //         priority,
// //         assignment_type,
// //         assignee,
// //         team_id,
// //         created_by,
// //         assigned_by,
// //         assignment_level
// //       ) 
// //       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
// //     `;

// //     db.query(
// //       sql,
// //       [
// //         nextId,
// //         taskCode,
// //         title,
// //         description,
// //         startDate || null,
// //         endDate || null,
// //         priority,
// //         assignmentType,

// //         // IMPORTANT
// //         assigneeJson,

// //         team_id || null,
// //         created_by || null,
// //         assigned_by || null,
// //         assignment_level || "HR"
// //       ],

// //       (err2, result2) => {

// //         if (err2) {
// //           console.error(err2);
// //           return res
// //             .status(500)
// //             .send("Database error");
// //         }

// //         res.json({
// //           success: true,
// //           message: "Task created successfully",
// //           taskId: nextId,
// //           taskCode: taskCode
// //         });
// //       }
// //     );
// //   });
// // });

// app.post("/tasks/create", (req, res) => {

//   const {
//     title,
//     description,
//     startDate,
//     endDate,
//     priority,
//     assignmentType,
//     assignee,
//     team_id,
//     created_by,
//     assigned_by,
//     assignment_level
//   } = req.body;

//   if (!title || !description) {
//     return res
//       .status(400)
//       .send("Title and Description required");
//   }

//   // =========================================
//   // ✅ PRIORITY → WEIGHTAGE
//   // =========================================

//   let weightage = 1;

//   if (priority === "Low") {
//     weightage = 1;
//   }
//   else if (priority === "Medium") {
//     weightage = 2;
//   }
//   else if (priority === "High") {
//     weightage = 3;
//   }

//   // =========================================
//   // ✅ ASSIGNEE ARRAY
//   // =========================================

//   const assigneeJson =
//     JSON.stringify(assignee || []);

//   // =========================================
//   // ✅ GET NEXT TASK ID
//   // =========================================

//   const getLastId =
//     `SELECT id FROM tasks ORDER BY id DESC LIMIT 1`;

//   db.query(getLastId, (err, result) => {

//     if (err) {
//       console.log(err);
//       return res.status(500).send(err);
//     }

//     let nextId = 1;

//     if (result.length > 0) {
//       nextId = result[0].id + 1;
//     }

//     const taskCode =
//       `TASK${String(nextId).padStart(3, "0")}`;

//     // =========================================
//     // ✅ INSERT TASK
//     // =========================================

//     const sql = `
//       INSERT INTO tasks (
//         id,
//         task_code,
//         title,
//         description,
//         start_date,
//         end_date,
//         priority,
//         weightage,
//         assignment_type,
//         assignee,
//         team_id,
//         created_by,
//         assigned_by,
//         assignment_level
//       ) 
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//     `;

//     db.query(
//       sql,
//       [
//         nextId,
//         taskCode,
//         title,
//         description,
//         startDate || null,
//         endDate || null,
//         priority,
//         weightage,
//         assignmentType,
//         assigneeJson,
//         team_id || null,
//         created_by || null,
//         assigned_by || null,
//         assignment_level || "HR"
//       ],

//       (err2, result2) => {

//         if (err2) {
//           console.error(err2);
//           return res
//             .status(500)
//             .send("Database error");
//         }

//         res.json({
//           success: true,
//           message: "Task created successfully 🚀",
//           taskId: nextId,
//           taskCode,
//           priority,
//           weightage
//         });
//       }
//     );
//   });
// });







// app.get("/notifications/:userId", (req, res) => {
//   const { userId } = req.params;

//   const sql = `
//     SELECT * FROM notifications
//     WHERE user_id = ?
//     ORDER BY created_at DESC
//     LIMIT 20
//   `;

//   db.query(sql, [userId], (err, results) => {
//     if (err) return res.status(500).send(err);
//     res.json(results);
//   });
// });


// app.put("/notifications/read/:id", (req, res) => {
//   const sql = "UPDATE notifications SET is_read = TRUE WHERE id = ?";
//   db.query(sql, [req.params.id], (err) => {
//     if (err) return res.status(500).send(err);
//     res.json({ message: "Marked as read" });
//   });
// });
 

//   app.get("/tasks", (req, res) => {
//   const sql = `
//     SELECT 
//       t.*,
//       AVG(tp.overall_progress) AS real_progress
//     FROM tasks t
//     LEFT JOIN task_progress tp ON t.id = tp.task_id
//     GROUP BY t.id
//     ORDER BY t.id DESC
//   `;

//   db.query(sql, (err, results) => {
//     if (err) return res.status(500).send(err);

//     const formatted = results.map(task => {
//       let assignees = [];

//       try {
//         const parsed = JSON.parse(task.assignee);
//         if (Array.isArray(parsed)) {
//           assignees = parsed.map(empId => ({ empId, name: empId }));
//         } else {
//           assignees = [{ empId: parsed, name: parsed }];
//         }
//       } catch {
//         assignees = [];
//       }

//       // ✅ Use real progress from task_progress table
//       const progress = task.real_progress != null
//         ? Math.round(task.real_progress)
//         : 0;

//       // ✅ Derive status from actual progress
//       let status = "Pending";
//       if (progress === 100) status = "Completed";
//       else if (progress > 0) status = "In Progress";

//       return {
//         ...task,
//         task: task.title,
//         dateRange: `${task.start_date || '—'} → ${task.end_date || '—'}`,
//         assignees,
//         progress,
//         status,
//         team: task.assignment_type === 'Entire Team' ? 'Team' : 'Custom'
//       };
//     });

//     res.json(formatted);
//   });
// });



  

//   // ✅ GET tasks for employee — includes progress + computed status
// app.get("/tasks/employee/:empId", (req, res) => {
//   const { empId } = req.params;

//   const subtaskSql = `
//     SELECT
//       id,
//      sub_title AS title,
//       description,
//       start_date,
//       end_date,
//       priority,
//       status,
//       progress,
//       'SUBTASK' as type
//     FROM task_splits
//     WHERE emp_id = ?
//   `;

//   const directSql = `
//     SELECT
//       id,
//       title,
//       description,
//       start_date,
//       end_date,
//       priority,
//       status,
//       progress,
//       assignee,
//       'DIRECT' as type
//     FROM tasks
//   `;

//   db.query(subtaskSql, [empId], (err, subtasks) => {
//     if (err) {
//       console.error(err);
//       return res.status(500).json({ message: "Database error", error: err });
//     }

//     db.query(directSql, (err2, allDirectTasks) => {
//       if (err2) {
//         console.error(err2);
//         return res.status(500).json({ message: "Database error", error: err2 });
//       }

//       // Filter direct tasks where assignee list contains empId
//       const directTasks = allDirectTasks.filter(task => {
//         try {
//           const assignees = JSON.parse(task.assignee || "[]");
//           return assignees.includes(empId);
//         } catch {
//           return false;
//         }
//       });

//       // Merge and format
//       const formattedSubtasks = subtasks.map(task => ({
//         id: `subtask-${task.id}`,
//         title: task.title || "Untitled Subtask",
//         description: task.description || "",
//         start_date: task.start_date,
//         end_date: task.end_date,
//         priority: task.priority || "Low",
//         status: task.status || "Pending",
//         progress: task.progress || 0,
//         type: "SUBTASK"
//       }));

//       const formattedDirect = directTasks.map(task => ({
//         id: `direct-${task.id}`,
//         title: task.title || "Untitled Task",
//         description: task.description || "",
//         start_date: task.start_date,
//         end_date: task.end_date,
//         priority: task.priority || "Low",
//         status: task.status || "Pending",
//         progress: task.progress || 0,
//         type: "DIRECT"
//       }));

//       const combined = [...formattedSubtasks, ...formattedDirect];

//       // Sort by start_date descending
//       combined.sort((a, b) => {
//         const dateA = a.start_date ? new Date(a.start_date) : new Date(0);
//         const dateB = b.start_date ? new Date(b.start_date) : new Date(0);
//         return dateB - dateA;
//       });

//       res.json(combined);
//     });
//   });
// });





  

// // Working Code
// app.post("/tasks/update-daily", (req, res) => {
//   const { empId, taskId, subTaskId, dailyProgress, overallProgress } = req.body;

//   const safeOverallProgress = Math.min(100, Math.max(0, Number(overallProgress) || 0));

//   const formattedProgress = (dailyProgress || []).map((item) => ({
//     date: item.date,
//     progress: Math.min(100, Math.max(0, Number(item.progress) || 0)),
//   }));

//   const workedDays = formattedProgress.filter(d => d.progress > 0).length;
//   const totalDays = formattedProgress.length || 1;
//   const consistencyScore = Math.round((workedDays / totalDays) * 100);

//   db.query(`SELECT end_date FROM tasks WHERE id = ?`, [taskId], (err, taskResult) => {
//     if (err) return res.status(500).json(err);

//     let deadlineScore = 100;

//     if (taskResult[0]?.end_date) {
//       const endDate = new Date(taskResult[0].end_date);
//       if (new Date() > endDate) deadlineScore = 50;
//     }

//     const kpiScore = Math.round(
//       safeOverallProgress * 0.5 +
//       consistencyScore * 0.3 +
//       deadlineScore * 0.2
//     );

//     let status = "Pending";
//     if (safeOverallProgress > 0 && safeOverallProgress < 100) status = "In Progress";
//     if (safeOverallProgress >= 100) status = "Completed";

//     const sql = `
//       INSERT INTO task_progress
//         (emp_id, task_id, sub_task_id, daily_progress, overall_progress, kpi_score)
//       VALUES (?, ?, ?, ?, ?, ?)
//       ON DUPLICATE KEY UPDATE
//         daily_progress = VALUES(daily_progress),
//         overall_progress = VALUES(overall_progress),
//         kpi_score = VALUES(kpi_score)
//     `;

//     db.query(sql, [
//       empId,
//       taskId,
//       subTaskId || null,
//       JSON.stringify(formattedProgress),
//       safeOverallProgress,
//       kpiScore
//     ], (err) => {
//       if (err) return res.status(500).json(err);

//       db.query(`UPDATE tasks SET status=? WHERE id=?`, [status, taskId]);

//       if (subTaskId) {
//         db.query(
//           `UPDATE task_splits SET status=?, progress=? WHERE id=?`,
//           [status, safeOverallProgress, subTaskId]
//         );
//       } else {
//         db.query(
//           `UPDATE task_splits SET status=?, progress=? WHERE task_id=?`,
//           [status, safeOverallProgress, taskId]
//         );
//       }

//       res.json({
//         success: true,
//         kpi: kpiScore,
//         overallProgress: safeOverallProgress,
//         status,
//         message: "Updated successfully 🚀"
//       });
//     });
//   });
// });

// // app.post("/tasks/update-daily", (req, res) => {

// //   const {
// //     empId,
// //     taskId,
// //     subTaskId,
// //     dailyProgress,
// //     overallProgress
// //   } = req.body;

// //   // =========================================
// //   // ✅ SAFE OVERALL PROGRESS
// //   // =========================================

// //   const safeOverallProgress =
// //     Math.min(
// //       100,
// //       Math.max(
// //         0,
// //         Number(overallProgress) || 0
// //       )
// //     );

// //   // =========================================
// //   // ✅ FORMAT DAILY PROGRESS
// //   // =========================================

// //   const formattedProgress =
// //     (dailyProgress || []).map((item) => ({

// //       date: item.date,

// //       progress:
// //         Math.min(
// //           100,
// //           Math.max(
// //             0,
// //             Number(item.progress) || 0
// //           )
// //         ),
// //     }));

// //   // =========================================
// //   // ✅ CONSISTENCY SCORE
// //   // =========================================

// //   const workedDays =
// //     formattedProgress.filter(
// //       d => Number(d.progress) > 0
// //     ).length;

// //   const totalDays =
// //     formattedProgress.length || 1;

// //   const consistencyScore =
// //     Math.round(
// //       (workedDays / totalDays) * 100
// //     );

// //   // =========================================
// //   // ✅ GET TASK DETAILS
// //   // =========================================

// //   db.query(

// //     `
// //       SELECT
// //         end_date,
// //         priority,
// //         weightage
// //       FROM tasks
// //       WHERE id = ?
// //     `,

// //     [taskId],

// //     (err, taskResult) => {

// //       if (err) {
// //         return res.status(500).json(err);
// //       }

// //       if (taskResult.length === 0) {
// //         return res.status(404).json({
// //           success: false,
// //           message: "Task not found"
// //         });
// //       }

// //       const task =
// //         taskResult[0];

// //       // =========================================
// //       // ✅ DEADLINE SCORE
// //       // =========================================

// //       let deadlineScore = 100;

// //       if (task.end_date) {

// //         const endDate =
// //           new Date(task.end_date);

// //         const today =
// //           new Date();

// //         endDate.setHours(23, 59, 59, 999);

// //         if (today > endDate) {
// //           deadlineScore = 50;
// //         }
// //       }

// //       // =========================================
// //       // ✅ KPI SCORE
// //       // =========================================

// //       const kpiScore =
// //         Math.round(

// //           (
// //             safeOverallProgress * 0.5
// //           ) +

// //           (
// //             consistencyScore * 0.3
// //           ) +

// //           (
// //             deadlineScore * 0.2
// //           )
// //         );

// //       // =========================================
// //       // ✅ WEIGHTAGE
// //       // =========================================

// //       const weightage =
// //         Number(task.weightage) || 1;

// //       // =========================================
// //       // ✅ TASK SCORE
// //       // =========================================

// //       const taskScore =
// //         Number(

// //           (
// //             (
// //               safeOverallProgress / 100
// //             ) * weightage
// //           ).toFixed(2)

// //         );

// //       // =========================================
// //       // ✅ STATUS
// //       // =========================================

// //       let status = "Pending";

// //       if (
// //         safeOverallProgress > 0 &&
// //         safeOverallProgress < 100
// //       ) {
// //         status = "In Progress";
// //       }

// //       if (safeOverallProgress >= 100) {
// //         status = "Completed";
// //       }

// //       // =========================================
// //       // ✅ SAVE TASK PROGRESS
// //       // =========================================

// //       const sql = `

// //         INSERT INTO task_progress
// //         (
// //           emp_id,
// //           task_id,
// //           sub_task_id,
// //           daily_progress,
// //           overall_progress,
// //           consistency_score,
// //           deadline_score,
// //           kpi_score,
// //           task_score
// //         )

// //         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)

// //         ON DUPLICATE KEY UPDATE

// //           daily_progress     = VALUES(daily_progress),
// //           overall_progress   = VALUES(overall_progress),
// //           consistency_score  = VALUES(consistency_score),
// //           deadline_score     = VALUES(deadline_score),
// //           kpi_score          = VALUES(kpi_score),
// //           task_score         = VALUES(task_score)

// //       `;

// //       db.query(

// //         sql,

// //         [
// //           empId,
// //           taskId,
// //           subTaskId || null,

// //           JSON.stringify(formattedProgress),

// //           safeOverallProgress,
// //           consistencyScore,
// //           deadlineScore,
// //           kpiScore,
// //           taskScore
// //         ],

// //         (err) => {

// //           if (err) {
// //             console.log(err);
// //             return res.status(500).json(err);
// //           }

// //           // =========================================
// //           // ✅ UPDATE MAIN TASK STATUS
// //           // =========================================

// //           db.query(

// //             `
// //               UPDATE tasks
// //               SET status = ?
// //               WHERE id = ?
// //             `,

// //             [
// //               status,
// //               taskId
// //             ]
// //           );

// //           // =========================================
// //           // ✅ UPDATE SUBTASK STATUS
// //           // =========================================

// //           if (subTaskId) {

// //             db.query(

// //               `
// //                 UPDATE task_splits
// //                 SET
// //                   status = ?,
// //                   progress = ?
// //                 WHERE id = ?
// //               `,

// //               [
// //                 status,
// //                 safeOverallProgress,
// //                 subTaskId
// //               ]
// //             );

// //           } else {

// //             db.query(

// //               `
// //                 UPDATE task_splits
// //                 SET
// //                   status = ?,
// //                   progress = ?
// //                 WHERE task_id = ?
// //               `,

// //               [
// //                 status,
// //                 safeOverallProgress,
// //                 taskId
// //               ]
// //             );
// //           }

// //           // =========================================
// //           // ✅ FINAL RESPONSE
// //           // =========================================

// //           res.json({

// //             success: true,

// //             priority:
// //               task.priority,

// //             weightage,

// //             overallProgress:
// //               safeOverallProgress,

// //             consistencyScore,

// //             deadlineScore,

// //             kpi:
// //               kpiScore,

// //             taskScore,

// //             status,

// //             message:
// //               "Updated successfully 🚀"
// //           });
// //         }
// //       );
// //     }
// //   );
// // });



// app.get("/tasks/subtasks/:empId", (req, res) => {
//   const { empId } = req.params;

//   const sql = `
//     SELECT 
//       ts.id,
//       t.title,
//       t.description,
//       t.start_date,
//       t.end_date,
//       t.priority,
//       ts.sub_title,
//       ts.status,
//       'SUBTASK' as type
//     FROM task_splits ts
//     JOIN tasks t ON t.id = ts.task_id
//     WHERE ts.assigned_to = ?
//   `;

//   db.query(sql, [empId], (err, result) => {
//     if (err) {
//       console.error("DB ERROR:", err);
//       return res.status(500).json(err);
//     }

//     res.json(result);
//   });
// });

// // ✅ TASK LEVEL PROGRESS
// app.get("/tasks/daily-progress/task/:taskId/:empId", (req, res) => {
//   const { taskId, empId } = req.params;

//   const sql = `
//     SELECT
//       daily_progress,
//       overall_progress,
//       kpi_score,
//       status
//     FROM task_progress
//     WHERE task_id = ?
//     AND emp_id = ?
//     LIMIT 1
//   `;

//   db.query(sql, [taskId, empId], (err, result) => {

//     if (err) {
//       console.log(err);
//       return res.status(500).json(err);
//     }

//     if (result.length === 0) {
//       return res.json({
//         dailyProgress: [],
//         overallProgress: 0,
//         kpi: 0,
//         isLocked: false,
//       });
//     }

//     const row = result[0];

//     let parsedProgress = [];

//     try {
//       parsedProgress = JSON.parse(row.daily_progress || "[]");
//     } catch {
//       parsedProgress = [];
//     }

//     const isLocked =
//       Number(row.overall_progress) >= 100 ||
//       row.status === "Completed";

//     return res.json({
//       dailyProgress: parsedProgress,
//       overallProgress: row.overall_progress || 0,
//       kpi: row.kpi_score || 0,
//       isLocked,
//     });
//   });
// });

// // ✅ SUBTASK LEVEL PROGRESS
// app.get("/tasks/daily-progress/subtask/:subTaskId/:empId", (req, res) => {
//   const { subTaskId, empId } = req.params;

//   const sql = `
//     SELECT 
//       tp.daily_progress,
//       tp.overall_progress,
//       ts.end_date,
//       ts.status
//     FROM task_progress tp
//     LEFT JOIN task_splits ts 
//       ON tp.sub_task_id = ts.id
//     WHERE tp.emp_id = ? 
//     AND tp.sub_task_id = ?
//   `;

//   db.query(sql, [empId, subTaskId], (err, result) => {
//     if (err) {
//       console.log(err);
//       return res.status(500).json(err);
//     }

//     // ✅ No saved progress yet
//     if (!result || result.length === 0) {
//       return res.json(null);
//     }

//     const row = result[0];

//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const endDate = row.end_date ? new Date(row.end_date) : null;

//     if (endDate) {
//       endDate.setHours(0, 0, 0, 0);
//     }

//     // ✅ LOCK CONDITIONS
//     const isLocked =
//       row.overall_progress === 100 ||
//       row.status === "Completed" ||
//       (endDate && endDate < today);

//     // ✅ IMPORTANT RESPONSE FORMAT
//     res.json({
//       dailyProgress: JSON.parse(row.daily_progress || "[]"),
//       overallProgress: row.overall_progress || 0,
//       isLocked,
//     });
//   });
// });



// // POST /extension-requests  (used by quick +1 day banner)
// app.post("/extension-requests", (req, res) => {
//   let { taskId, empId, reason, requestedEndDate } = req.body;

//   if (!taskId || !empId || !reason || !requestedEndDate) {
//     return res.status(400).json({ message: "All fields are required." });
//   }

//   // FIX: strip any 'direct-' or 'subtask-' prefix before DB insert
//   taskId = taskId.toString().replace(/^(direct-|subtask-)/, "");

//   const sql = `
//     INSERT INTO task_extensions 
//     (task_id, emp_id, reason, requested_end_date, status, created_at)
//     VALUES (?, ?, ?, ?, 'PENDING', NOW())
//   `;

//   db.query(sql, [taskId, empId, reason, requestedEndDate], (err, result) => {
//     if (err) {
//       console.error("Extension insert error:", err);
//       return res.status(500).json(err);
//     }
//     res.json({ success: true, id: result.insertId });
//   });
// });

// // POST /tasks/request-extension  (used by the modal in Emptask & Tltask)
// app.post("/reject-extension", (req, res) => {
//   const { requestId } = req.body;

//   db.query(
//     `UPDATE task_extensions SET status = 'REJECTED' WHERE id = ? AND status = 'PENDING'`,
//     [requestId],
//     (err, result) => {
//       if (err) return res.status(500).json(err);
//       if (result.affectedRows === 0)
//         return res.status(404).json({ message: "Request not found or already processed." });
//       res.json({ success: true });
//     }
//   );
// });
// /* ===============================
//    HR GET ALL REQUESTS
// ================================= */
// app.get("/extension-requests", (req, res) => {
//   const sql = `
//     SELECT 
//       id,
//       task_id,
//       emp_id,
//       reason,
//       requested_end_date,
//       status,
//       created_at
//     FROM task_extensions
//     ORDER BY id DESC
//   `;

//   db.query(sql, (err, results) => {
//     if (err) {
//       console.error("Fetch extension requests error:", err);
//       return res.status(500).json(err);
//     }

//     res.json(results);
//   });
// });

// app.put("/tasks/update-status/:id", (req, res) => {
//   const { id } = req.params;

//   console.log("Updating ID:", id); // 👈 ADD THIS

//   const sql = `
//     UPDATE task_splits
//     SET status = 'Completed', progress = 100
//     WHERE id = ?
//   `;

//   db.query(sql, [id], (err, result) => {
//     if (err) {
//       console.error("DB ERROR:", err);
//       return res.status(500).json(err);
//     }

//     console.log("DB RESULT:", result); // 👈 ADD THIS

//     res.json({ success: true });
//   });
// });
// /* ===============================
//    APPROVE REQUEST
// ================================= */
// app.post("/approve-extension", (req, res) => {
//   const { requestId } = req.body;

//   db.query(
//     `SELECT * FROM task_extensions WHERE id = ? AND status = 'PENDING'`,
//     [requestId],
//     (err, rows) => {
//       if (err) return res.status(500).json(err);
//       if (rows.length === 0)
//         return res.status(404).json({ message: "Request not found" });

//       const reqData = rows[0];

//       db.query(
//         `UPDATE tasks SET end_date = ? WHERE id = ?`,
//         [reqData.requested_end_date, reqData.task_id],
//         (err2) => {
//           if (err2) return res.status(500).json(err2);

//           db.query(
//             `UPDATE task_extensions SET status='APPROVED' WHERE id=?`,
//             [requestId]
//           );

//           res.json({ success: true });
//         }
//       );
//     }
//   );
// });

// /* ===============================
//    REJECT REQUEST
// ================================= */
// app.post("/reject-extension", (req, res) => {
//   const { requestId } = req.body;

//   db.query(
//     `UPDATE task_extensions 
//      SET status='REJECTED' 
//      WHERE id=?`,
//     [requestId],
//     (err) => {
//       if (err) return res.status(500).json(err);

//       res.json({ success: true });
//     }
//   );
// });



// app.put("/tasks/:id", (req, res) => {
//   const { id } = req.params;

//   const {
//     title,
//     description,
//     startDate,
//     endDate,
//     priority,
//     assignee,
//     assignmentType
//   } = req.body;

//   const sql = `
//     UPDATE tasks 
//     SET title=?, 
//         description=?, 
//         start_date=?, 
//         end_date=?, 
//         priority=?, 
//         assignee=?, 
//         assignment_type=? 
//     WHERE id=?
//   `;

//   db.query(
//     sql,
//     [
//       title,
//       description,
//       startDate,
//       endDate,
//       priority,
//       JSON.stringify(assignee || []),
//       assignmentType,
//       id
//     ],
//     (err) => {
//       if (err) return res.status(500).send(err);
//       res.send("Updated");
//     }
//   );
// });



// app.delete("/tasks/:id", (req, res) => {
//   const taskId = req.params.id;

//   // delete subtasks first
//   db.query(
//     "DELETE FROM task_splits WHERE parent_task_id=?",
//     [taskId],
//     (err) => {
//       if (err) return res.status(500).send(err);

//       // then delete main task
//       db.query(
//         "DELETE FROM tasks WHERE id=?",
//         [taskId],
//         (err2) => {
//           if (err2) return res.status(500).send(err2);
//           res.send("Deleted");
//         }
//       );
//     }
//   );
// });

//   app.get("/tasks/extension-requests/:empId", (req, res) => {
//     const { empId } = req.params;

//     const sql = `
//       SELECT r.*, t.title 
//       FROM task_extension_requests r
//       JOIN tasks t ON r.task_id = t.id
//       WHERE r.emp_id = ?
//       ORDER BY r.created_at DESC
//     `;

//     db.query(sql, [empId], (err, data) => {
//       if (err) return res.status(500).send(err);
//       res.send(data);
//     });
//   });

//  app.get("/tasks/full", (req, res) => {
//   const sql = `
//     SELECT t.*, tp.emp_id, tp.daily_progress, tp.overall_progress
//     FROM tasks t
//     LEFT JOIN task_progress tp 
//       ON t.id = tp.task_id
//     ORDER BY t.id DESC
//   `;

//   db.query(sql, (err, results) => {
//     if (err) return res.status(500).send(err);

//     const tasksMap = {};

//     results.forEach(row => {
//       let assignees = [];

//       try {
//         const parsed = JSON.parse(row.assignee);
//         assignees = Array.isArray(parsed) ? parsed : [parsed];
//       } catch {
//         assignees = [row.assignee];
//       }

//       if (!tasksMap[row.id]) {
//         tasksMap[row.id] = {
//           id: row.id,
//           task: row.title,
//           description: row.description,
//           priority: row.priority,
//           team: row.assignment_type,
//           start_date: row.start_date,
//           end_date: row.end_date,
//           assignees: [],
//           assigneeMap: {}
//         };
//       }

//       assignees.forEach(empId => {
//         if (!tasksMap[row.id].assigneeMap[empId]) {
//           tasksMap[row.id].assigneeMap[empId] = {
//             empId,
//             progress: 0,
//             daily: [0, 0, 0, 0, 0, 0, 0]
//           };
//         }

//         if (row.emp_id === empId) {
//           tasksMap[row.id].assigneeMap[empId].progress =
//             row.overall_progress || 0;

//           tasksMap[row.id].assigneeMap[empId].daily =
//             row.daily_progress
//               ? JSON.parse(row.daily_progress)
//               : [0, 0, 0, 0, 0, 0, 0];
//         }
//       });
//     });

//     const finalTasks = Object.values(tasksMap).map(task => ({
//       ...task,
//       assignees: Object.values(task.assigneeMap)
//     }));

//     res.json(finalTasks);
//   });
// });

//   app.get("/tasks/user/:empId/:role", (req, res) => {
//     const { empId } = req.params;
//     let { role } = req.params;

//     if (!role) {
//       return res.status(400).json({ message: "Role required" });
//     }

//     role = role.toUpperCase().trim();

//     console.log("ROLE:", role);

//     // ✅ HR → ALL
//     if (role === "HR") {
//       db.query("SELECT * FROM tasks", (err, data) => {
//         if (err) return res.status(500).send(err);
//         res.json(data);
//       });
//     }

//     // ✅ EMPLOYEE
//     else if (role === "EMPLOYEE") {
//       db.query("SELECT * FROM tasks", (err, data) => {
//         if (err) return res.status(500).send(err);

//         const filtered = data.filter((task) => {
//           try {
//             const list = JSON.parse(task.assignee || "[]");
//             return list.includes(empId);
//           } catch {
//             return false;
//           }
//         });

//         res.json(filtered);
//       });
//     }

//     // ✅ TL
//     else if (role === "TL") {
//       const sql = `
//         SELECT member_empId 
//         FROM team_members 
//         WHERE team_id IN (
//           SELECT id FROM teams WHERE leader_empId = ?
//         )
//       `;

//       db.query(sql, [empId], (err, members) => {
//         if (err) return res.status(500).send(err);

//         const teamIds = members.map((m) => m.member_empId);

//         db.query("SELECT * FROM tasks", (err2, tasks) => {
//           if (err2) return res.status(500).send(err2);

//           const filtered = tasks.filter((task) => {
//             try {
//               const list = JSON.parse(task.assignee || "[]");
//               return list.some((id) => teamIds.includes(id));
//             } catch {
//               return false;
//             }
//           });

//           res.json(filtered);
//         });
//       });
//     }

//     else {
//       res.status(400).json({ message: "Invalid role", role });
//     }
//   });




// // ============================================================
// // GET /performance/weekly
// // Query params: start (YYYY-MM-DD), end (YYYY-MM-DD)
// // ============================================================
// app.get("/performance/weekly", (req, res) => {
//   const { start, end } = req.query;

//   const sql = `
//     SELECT 
//       u.empId,
//       u.name,
//       u.role,
//       tp.daily_progress,
//       tp.task_id
//     FROM users u
//     LEFT JOIN task_progress tp ON u.empId = tp.emp_id
//     WHERE u.role IN ('EMPLOYEE', 'TL')
//   `;

//   db.query(sql, (err, results) => {
//     if (err) return res.status(500).json(err);

//     // =========================================
//     // ✅ DATE RANGE from query params
//     // =========================================
//     const rangeStart = new Date(start);
//     const rangeEnd   = new Date(end);
//     rangeEnd.setHours(23, 59, 59, 999); // include full end day

//     // =========================================
//     // ✅ DATE UTILITIES
//     // =========================================
//     const isSunday = (date) => date.getDay() === 0;

//     const isThirdSaturday = (date) => {
//       if (date.getDay() !== 6) return false;
//       let saturdayCount = 0;
//       for (let d = 1; d <= date.getDate(); d++) {
//         const temp = new Date(date.getFullYear(), date.getMonth(), d);
//         if (temp.getDay() === 6) saturdayCount++;
//       }
//       return saturdayCount === 3;
//     };

//     const isWorkingDay = (date) => !isSunday(date) && !isThirdSaturday(date);

//     // =========================================
//     // ✅ BUILD WORKING DAYS IN RANGE
//     // =========================================
//     const getWorkingDaysInRange = () => {
//       const days = [];
//       const cursor = new Date(rangeStart);
//       while (cursor <= rangeEnd) {
//         if (isWorkingDay(cursor)) {
//           days.push(cursor.toISOString().split("T")[0]);
//         }
//         cursor.setDate(cursor.getDate() + 1);
//       }
//       return days;
//     };

//     const workingDaysInRange = getWorkingDaysInRange();

//     // =========================================
//     // ✅ BUILD USER MAP
//     // =========================================
//     const userMap = {};

//     results.forEach((row) => {
//       if (!userMap[row.empId]) {
//         userMap[row.empId] = {
//           empId: row.empId,
//           name: row.name,
//           role: row.role,
//           totalProgress: 0,
//           totalEntries: 0,
//           taskIds: new Set(),
//           onTimeDays: 0,
//         };
//       }

//       if (row.task_id) {
//         userMap[row.empId].taskIds.add(row.task_id);
//       }

//       if (row.daily_progress) {
//         try {
//           const daily = JSON.parse(row.daily_progress);

//           // ✅ Filter by working days within the selected week range
//           const filtered = daily.filter((d) =>
//             workingDaysInRange.includes(d.date)
//           );

//           filtered.forEach((d) => {
//             const progress = Number(d.progress) || 0;
//             userMap[row.empId].totalProgress += progress;
//             userMap[row.empId].totalEntries++;
//             if (progress >= 75) userMap[row.empId].onTimeDays++;
//           });
//         } catch (e) {
//           console.log("Progress Parse Error:", e);
//         }
//       }
//     });

//     const leaderboard = Object.values(userMap).map((u) => {
//       const assigned = u.taskIds.size || 1;

//       const avgProgress =
//         u.totalEntries > 0
//           ? Math.round(u.totalProgress / u.totalEntries)
//           : 0;

//       const completed =
//         avgProgress >= 75
//           ? assigned
//           : Math.max(1, Math.round((avgProgress / 100) * assigned));

//       const onTime = u.onTimeDays;

//       let rating =
//         (completed / assigned) * 4 +
//         (onTime / Math.max(completed, 1)) * 1;

//       rating = Math.min(5, Number(rating.toFixed(1)));

//       return {
//         empId: u.empId,
//         name: u.name,
//         role: u.role,
//         progress: avgProgress,
//         rating,
//         tasks: assigned,
//         completed,
//         onTime,
//         weeklyScore: avgProgress,
//       };
//     });

//     // =========================================
//     // ✅ SORT → RANK → RESPOND
//     // =========================================
//     leaderboard.sort((a, b) =>
//       b.rating !== a.rating ? b.rating - a.rating : b.progress - a.progress
//     );

//     const ranked = leaderboard.map((u, index) => ({ ...u, rank: index + 1 }));

//     res.json(ranked);
//   });
// });



// app.get("/performance/team", (req, res) => {
//   const { start, end } = req.query;

//   const sql = `
//     SELECT 
//       t.id AS team_id,
//       t.name AS team_name,
//       tp.daily_progress
//     FROM teams t
//     LEFT JOIN team_members tm ON t.id = tm.team_id
//     LEFT JOIN task_progress tp ON tp.emp_id = tm.member_empId
//   `;

//   db.query(sql, (err, results) => {
//     if (err) return res.status(500).json(err);

  
//     const rangeStart = new Date(start);
//     const rangeEnd   = new Date(end);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const isSunday = (date) => date.getDay() === 0;

//     const isThirdSaturday = (date) => {
//       if (date.getDay() !== 6) return false;
//       let saturdayCount = 0;
//       for (let d = 1; d <= date.getDate(); d++) {
//         const temp = new Date(date.getFullYear(), date.getMonth(), d);
//         if (temp.getDay() === 6) saturdayCount++;
//       }
//       return saturdayCount === 3;
//     };

//     const isWorkingDay = (date) => !isSunday(date) && !isThirdSaturday(date);

//     // ✅ Build ISO date strings for all working days in range
//     const getWorkingDaysInRange = () => {
//       const days = [];
//       const cursor = new Date(rangeStart);
//       while (cursor <= rangeEnd) {
//         if (isWorkingDay(cursor)) {
//           days.push(cursor.toISOString().split("T")[0]);
//         }
//         cursor.setDate(cursor.getDate() + 1);
//       }
//       return days;
//     };

//     const workingDaysInRange = getWorkingDaysInRange();

//     const teamMap = {};

//     results.forEach((row) => {
//       if (!teamMap[row.team_id]) {
//         teamMap[row.team_id] = {
//           name: row.team_name,
//           totalProgress: 0,
//           dayCount: 0,
//         };
//       }

//       if (row.daily_progress) {
//         try {
//           const daily = JSON.parse(row.daily_progress);

//           // ✅ Filter by actual working days in the selected date range
//           //    Previously used daily.slice(-7) which was incorrect
//           const filtered = daily.filter((d) =>
//             workingDaysInRange.includes(d.date)
//           );

//           filtered.forEach((d) => {
//             teamMap[row.team_id].totalProgress += Number(d.progress) || 0;
//             teamMap[row.team_id].dayCount++;
//           });
//         } catch {}
//       }
//     });

//     const teams = Object.values(teamMap).map((t) => ({
//       name: t.name,
//       progress:
//         t.dayCount > 0 ? Math.round(t.totalProgress / t.dayCount) : 0,
//     }));

//     res.json(teams);
//   });
// });

 
//   app.get("/tasks", async (req, res) => {
//     try {
//       const [tasks] = await db.query("SELECT * FROM tasks ORDER BY deadline ASC");
//       res.json(tasks);
//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   });


//   // app.get("/get-user", verifyToken, async (req, res) => {
//   //   const userId = req.user.id;

//   //   const [user] = await db.query("SELECT name, role FROM users WHERE id=?", [userId]);

//   //   res.json(user[0]);
//   // });

//   app.get("/get-user", async (req, res) => {
//     try {
//       // 👉 Option 1: Send userId from query (recommended for now)
//       const userId = req.query.id;

//       if (!userId) {
//         return res.status(400).json({ message: "User ID required" });
//       }

//       const [user] = await db.query(
//         "SELECT name, role FROM users WHERE id = ?",
//         [userId]
//       );

//       if (user.length === 0) {
//         return res.status(404).json({ message: "User not found" });
//       }

//       res.json(user[0]);

//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   });

//   app.get("/tasks/tl/:empId", (req, res) => {
//     const { empId } = req.params;

//     const sql = `SELECT * FROM tasks ORDER BY id DESC`;

//     db.query(sql, (err, tasks) => {
//       if (err) return res.status(500).send(err);

//       const filtered = tasks.filter((task) => {
//         try {
//           const assignees = JSON.parse(task.assignee || "[]");

//           // ✅ ANY TASKS WHERE TL IS ASSIGNED
//           return assignees.includes(empId);
//         } catch {
//           return false;
//         }
//       });

//       res.json(filtered);
//     });
//   });

//  app.get("/tasks/tl-only/:empId", (req, res) => {
//   const { empId } = req.params;

//   // Step 1: Find all teams where this empId is the leader
//   db.query(
//     "SELECT id FROM teams WHERE leader_empId = ?",
//     [empId],
//     (err, teams) => {
//       if (err) return res.status(500).send(err);

//       // Step 2: Get all member empIds from those teams
//       if (teams.length === 0) {
//         // No team led → fall back to direct assignment only
//         return db.query(
//           "SELECT * FROM tasks WHERE assignee LIKE ? ORDER BY id DESC",
//           [`%${empId}%`],
//           (err2, result) => {
//             if (err2) return res.status(500).send(err2);
//             res.json(result);
//           }
//         );
//       }

//       const teamIds = teams.map(t => t.id);

//       db.query(
//         "SELECT member_empId FROM team_members WHERE team_id IN (?)",
//         [teamIds],
//         (err2, members) => {
//           if (err2) return res.status(500).send(err2);

//           const memberIds = members.map(m => m.member_empId);

//           // Step 3: Fetch all tasks, then filter in JS
//           db.query(
//             "SELECT * FROM tasks ORDER BY id DESC",
//             (err3, tasks) => {
//               if (err3) return res.status(500).send(err3);

//               const filtered = tasks.filter(task => {
//                 try {
//                   const assignees = JSON.parse(task.assignee || "[]");

//                   // Show if TL is directly assigned
//                   if (assignees.includes(empId)) return true;

//                   // Show if ANY team member is assigned (Entire Team tasks)
//                   if (
//                     task.assignment_type === "Entire Team" &&
//                     assignees.some(id => memberIds.includes(id))
//                   ) return true;

//                   return false;
//                 } catch {
//                   return false;
//                 }
//               });

//               res.json(filtered);
//             }
//           );
//         }
//       );
//     }
//   );
// });



//   app.get("/tasks/daily-progress/:taskId/:empId", (req, res) => {
//     const { taskId, empId } = req.params;

//     const sql = `
//       SELECT daily_progress 
//       FROM task_progress 
//       WHERE task_id = ? AND emp_id = ?
//     `;

//     db.query(sql, [taskId, empId], (err, result) => {
//       if (err) return res.status(500).json(err);

//       if (result.length === 0) {
//         return res.json(null);
//       }

//       // ✅ RETURN ARRAY DIRECTLY
//       res.json(JSON.parse(result[0].daily_progress));
//     });
//   });


  
//   app.get("/users/list", (req, res) => {
//     db.query(
//       "SELECT empId, name, role FROM users WHERE role IN ('EMPLOYEE','TL')",
//       (err, result) => {
//         if (err) return res.status(500).send(err);
//         res.json(result);
//       }
//     );
//   });
//   app.get("/reports/:empId", async (req, res) => {
//     const { empId } = req.params;

//     try {
//       const [rows] = await db.query(
//         `
//         SELECT 
//           r.file_name AS name,
//           r.week,
//           r.date,
//           COUNT(t.id) AS total_tasks,
//           SUM(CASE WHEN t.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_tasks
//         FROM reports r
//         LEFT JOIN tasks t ON t.week = r.week AND t.assigned_to = ?
//         WHERE r.emp_id = ?
//         GROUP BY r.id
//         `,
//         [empId, empId]
//       );

//       res.json(rows);
//     } catch (err) {
//       console.error(err);
//       res.status(500).json({ error: "Server error" });
//     }
//   });

 

// app.get("/dashboard/:empId", (req, res) => {

//   const { empId } = req.params;

//   // =========================================
//   // 1️⃣ GET USER
//   // =========================================

//   db.query(
//     `
//       SELECT
//         name,
//         role
//       FROM users
//       WHERE empId = ?
//     `,
//     [empId],

//     (err, userRes) => {

//       if (err) {
//         return res.status(500).send(err);
//       }

//       const user =
//         userRes[0] || {
//           name: "Unknown",
//           role: "EMPLOYEE"
//         };

//       // =========================================
//       // 2️⃣ GET TASKS
//       // =========================================

//       db.query(
//         `
//           SELECT *
//           FROM tasks
//         `,
//         (err2, tasks) => {

//           if (err2) {
//             return res.status(500).send(err2);
//           }

//           // =========================================
//           // ✅ FILTER MY TASKS
//           // =========================================

//           const myTasks = tasks.filter(task => {

//             try {

//               const list =
//                 JSON.parse(task.assignee || "[]");

//               return Array.isArray(list)
//                 ? list.includes(empId)
//                 : list === empId;

//             } catch {

//               return false;
//             }
//           });

//           const totalTasks =
//             myTasks.length;

//           // =========================================
//           // ✅ SPLIT TASK TYPES
//           // =========================================

//           const individualTaskIds =
//             myTasks
//               .filter(
//                 t =>
//                   t.assignment_type === "Single Employee"
//               )
//               .map(t => t.id);

//           const teamTaskIds =
//             myTasks
//               .filter(
//                 t =>
//                   t.assignment_type === "Multiple Employees" ||
//                   t.assignment_type === "Entire Team"
//               )
//               .map(t => t.id);

//           // =========================================
//           // 3️⃣ GET TASK PROGRESS
//           // =========================================

//           db.query(
//             `
//               SELECT
//                 task_id,
//                 daily_progress,
//                 overall_progress,
//                 kpi_score,
//                 task_score
//               FROM task_progress
//               WHERE emp_id = ?
//             `,
//             [empId],

//             (err3, progressRows) => {

//               if (err3) {
//                 return res.status(500).send(err3);
//               }

//               // =========================================
//               // ✅ INDIVIDUAL TASK COMPLETION
//               // =========================================

//               const individualCompleted =
//                 progressRows.filter(row => {

//                   return (
//                     individualTaskIds.includes(row.task_id) &&

//                     (
//                       Number(row.overall_progress) >= 75 ||

//                       (() => {

//                         try {

//                           const daily =
//                             JSON.parse(
//                               row.daily_progress || "[]"
//                             );

//                           const last =
//                             daily[daily.length - 1];

//                           return (
//                             last &&
//                             Number(last.progress) === 100
//                           );

//                         } catch {

//                           return false;
//                         }

//                       })()
//                     )
//                   );

//                 }).length;

//               const individualPending =
//                 Math.max(
//                   individualTaskIds.length -
//                   individualCompleted,
//                   0
//                 );

//               // =========================================
//               // ✅ TEAM TASK COMPLETION
//               // =========================================

//               const teamCompleted =
//                 progressRows.filter(row => {

//                   return (
//                     teamTaskIds.includes(row.task_id) &&
//                     Number(row.overall_progress) >= 75
//                   );

//                 }).length;

//               const teamPending =
//                 Math.max(
//                   teamTaskIds.length -
//                   teamCompleted,
//                   0
//                 );

//               // =========================================
//               // ✅ DAILY CHART DATA
//               // =========================================

//               let allDailyEntries = [];

//               progressRows.forEach(row => {

//                 try {

//                   const daily =
//                     JSON.parse(
//                       row.daily_progress || "[]"
//                     );

//                   daily.forEach(d => {

//                     allDailyEntries.push(
//                       Number(d.progress) || 0
//                     );

//                   });

//                 } catch {}
//               });

//               // =========================================
//               // ✅ SPLIT INTO 4 WEEKS
//               // =========================================

//               const weeks = [[], [], [], []];

//               allDailyEntries.forEach((val, i) => {

//                 const weekIndex =
//                   Math.min(
//                     Math.floor(i / 7),
//                     3
//                   );

//                 weeks[weekIndex].push(val);

//               });

//               // =========================================
//               // ✅ BUILD CHART
//               // =========================================

//               const chart =
//                 weeks.map((week, i) => {

//                   const avg =
//                     week.length
//                       ? Math.round(
//                           week.reduce((a, b) => a + b, 0)
//                           / week.length
//                         )
//                       : 0;

//                   return {

//                     name:
//                       `W${i + 1}`,

//                     completion:
//                       avg,

//                     productivity:
//                       Math.max(avg - 5, 0),

//                     hasData:
//                       week.length > 0
//                   };
//                 });

//               // =========================================
//               // ✅ PERFORMANCE %
//               // =========================================

//               const weeksWithData =
//                 chart.filter(w => w.hasData);

//               const performance =
//                 weeksWithData.length
//                   ? Math.round(

//                       weeksWithData.reduce(
//                         (sum, w) =>
//                           sum + w.completion,
//                         0
//                       )

//                       / weeksWithData.length

//                     )
//                   : 0;

//               // =========================================
//               // ✅ KPI AVERAGE
//               // =========================================

//               const totalKpi =
//                 progressRows.reduce(
//                   (sum, row) =>
//                     sum + (Number(row.kpi_score) || 0),
//                   0
//                 );

//               const avgKpi =
//                 progressRows.length > 0
//                   ? Math.round(
//                       totalKpi /
//                       progressRows.length
//                     )
//                   : 0;

//               // =========================================
//               // ✅ TASK SCORE TOTAL
//               // =========================================

//               const totalTaskScore =
//                 progressRows.reduce(
//                   (sum, row) =>
//                     sum + (Number(row.task_score) || 0),
//                   0
//                 );

//               // =========================================
//               // ✅ COMPLETED TASKS
//               // =========================================

//               const completedTasks =
//                 progressRows.filter(row => {

//                   if (
//                     Number(row.overall_progress) >= 75
//                   ) {
//                     return true;
//                   }

//                   try {

//                     const daily =
//                       JSON.parse(
//                         row.daily_progress || "[]"
//                       );

//                     const last =
//                       daily[daily.length - 1];

//                     return (
//                       last &&
//                       Number(last.progress) === 100
//                     );

//                   } catch {

//                     return false;
//                   }

//                 }).length;

//               const pendingTasks =
//                 Math.max(
//                   totalTasks - completedTasks,
//                   0
//                 );

//               // =========================================
//               // 4️⃣ GET TEAM
//               // =========================================

//               db.query(
//                 `
//                   SELECT DISTINCT
//                     t.id,
//                     t.name

//                   FROM teams t

//                   LEFT JOIN team_members tm
//                     ON t.id = tm.team_id

//                   WHERE
//                     t.leader_empId = ?
//                     OR tm.member_empId = ?
//                 `,
//                 [empId, empId],

//                 (err4, teamRes) => {

//                   if (err4) {
//                     return res.status(500).send(err4);
//                   }

//                   const teamNames =
//                     teamRes.map(t => t.name);

//                   // =========================================
//                   // ✅ AWARD SYSTEM
//                   // =========================================

//                   let award =
//                     "No Award";

//                   let badge =
//                     "🥉";

//                   let performanceLevel =
//                     "Average";

//                   let teamRank =
//                     3;

//                   if (performance >= 90) {

//                     award =
//                       "Star Performer";

//                     badge =
//                       "🏆";

//                     performanceLevel =
//                       "Excellent";

//                     teamRank =
//                       1;
//                   }

//                   else if (performance >= 75) {

//                     award =
//                       "Best Contributor";

//                     badge =
//                       "🥈";

//                     performanceLevel =
//                       "Good";

//                     teamRank =
//                       2;
//                   }

//                   else if (performance >= 50) {

//                     award =
//                       "Active Performer";

//                     badge =
//                       "🥉";

//                     performanceLevel =
//                       "Average";

//                     teamRank =
//                       3;
//                   }

//                   else {

//                     award =
//                       "Needs Improvement";

//                     badge =
//                       "⚠️";

//                     performanceLevel =
//                       "Low";

//                     teamRank =
//                       4;
//                   }

//                   // =========================================
//                   // ✅ FINAL RESPONSE
//                   // =========================================

//                   res.json({

//                     // =====================================
//                     // USER
//                     // =====================================

//                     user: {

//                       name:
//                         user.name,

//                       designation:
//                         user.role
//                     },

//                     // =====================================
//                     // STATS
//                     // =====================================

//                     stats: {

//                       totalTasks,
//                       completedTasks,
//                       pendingTasks,

//                       individualTasks:
//                         individualTaskIds.length,

//                       individualCompleted,
//                       individualPending,

//                       teamTasks:
//                         teamTaskIds.length,

//                       teamCompleted,
//                       teamPending,

//                       performance,

//                       avgKpi,

//                       totalTaskScore:
//                         Number(
//                           totalTaskScore.toFixed(2)
//                         ),

//                       attendance:
//                         96,

//                       workStatus:
//                         teamNames.length > 0
//                           ? "Team Based"
//                           : "Individual"
//                     },

//                     // =====================================
//                     // CHART
//                     // =====================================

//                     chart,

//                     // =====================================
//                     // TEAM INFO
//                     // =====================================

//                     team: {

//                       name:
//                         teamNames.length > 0
//                           ? teamNames.join(", ")
//                           : "No Team",

//                       contribution:
//                         performance || 0,

//                       award,
//                       badge,
//                       performanceLevel,
//                       teamRank
//                     }
//                   });
//                 }
//               );
//             }
//           );
//         }
//       );
//     }
//   );
// });

// // Get HR tasks assigned to TL
// app.get("/tasks/hr-assigned/:empId", (req, res) => {

//   const { empId } = req.params;

//   const sql = `
//     SELECT *
//     FROM tasks
//     WHERE assignment_type = 'Entire Team'
//     ORDER BY id DESC
//   `;

//   db.query(sql, (err, tasks) => {

//     if (err) {
//       console.log(err);
//       return res.status(500).send(err);
//     }

//     const filtered = tasks.filter((task) => {

//       try {

//         let assignees = [];

//         // assignee stored as JSON string
//         if (task.assignee?.startsWith("[")) {
//           assignees = JSON.parse(task.assignee);
//         }

//         // fallback if normal string
//         else {
//           assignees = [task.assignee];
//         }

//         return assignees.includes(empId);

//       } catch (error) {
//         console.log(error);
//         return false;
//       }
//     });

//     res.json(filtered);

//   });
// });

// app.post("/tasks/assign", (req, res) => {
//   const { taskId, assigneeEmpIds, tlEmpId } = req.body;

//   const values = assigneeEmpIds.map(empId => [
//     taskId,
//     empId,
//     tlEmpId
//   ]);

//   const sql = `
//     INSERT INTO task_assignments (task_id, emp_id, assigned_by)
//     VALUES ?
//   `;

//   db.query(sql, [values], (err, result) => {
//     if (err) return res.status(500).send(err);

//     res.json({
//       message: "Task assigned to team successfully",
//       inserted: result.affectedRows
//     });
//   });
// });


// app.get("/tasks/team/:tlEmpId", (req, res) => {
//   const { tlEmpId } = req.params;

//   const sql = `
//     SELECT 
//       t.id,
//       t.title,
//       t.description,
//       t.priority,
//       t.start_date,
//       t.end_date,
//       ta.emp_id,
//       ta.status
//     FROM tasks t
//     JOIN task_assignments ta ON t.id = ta.task_id
//     WHERE ta.assigned_by = ?
//   `;

//   db.query(sql, [tlEmpId], (err, result) => {
//     if (err) return res.status(500).send(err);
//     res.json(result);
//   });
// });

// app.post("/tasks/split", (req, res) => {
//   const { taskId, splits, tlEmpId } = req.body;

//   if (!taskId || !splits?.length || !tlEmpId) {
//     return res.status(400).send("Invalid data");
//   }

//   const parentSql = `SELECT * FROM tasks WHERE id = ?`;

//   db.query(parentSql, [taskId], (err, parentResult) => {
//     if (err) return res.status(500).send(err);

//     if (parentResult.length === 0) {
//       return res.status(404).send("Task not found");
//     }

//     const parentTask = parentResult[0];

//     const insertPromises = splits.map((split) => {
//       return new Promise((resolve, reject) => {

//         const insertSql = `
//           INSERT INTO task_splits (
//             parent_task_id,
//             parent_task_code,
//             tl_emp_id,
//             emp_id,
//             task_id,
//             sub_title,
//             description,
//             start_date,
//             end_date,
//             priority,
//             status,
//             completion,
//             progress,
//             created_at
//           )
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
//         `;

//         db.query(
//           insertSql,
//           [
//             parentTask.id,
//             parentTask.task_code,
//             tlEmpId,
//             split.emp_id,
//             parentTask.id,
//             split.title,               // goes into sub_title
//             parentTask.description,
//             parentTask.start_date,
//             parentTask.end_date,
//             parentTask.priority || "Medium",
//             "Pending",
//             0,
//             0
//           ],
//           (insertErr, result) => {
//             if (insertErr) {
//               console.log("INSERT ERROR:", insertErr);
//               return reject(insertErr);
//             }
//             resolve(result);
//           }
//         );
//       });
//     });

//     Promise.all(insertPromises)
//       .then(() => {
//         db.query(`UPDATE tasks SET status='Delegated' WHERE id=?`, [taskId]);

//         res.json({
//           success: true,
//           message: "Tasks delegated successfully 🚀"
//         });
//       })
//       .catch((error) => {
//         console.log(error);
//         res.status(500).send(error);
//       });
//   });
// });
// app.get("/tasks/tl-overview/:tlId", (req, res) => {
//   const { tlId } = req.params;

//   const sql = `
//     SELECT 
//       ts.id,
//       ts.parent_task_id,
//       ts.tl_emp_id,
//       ts.emp_id,
//       ts.sub_title AS subtask_title,
//       ts.description,
//       ts.start_date,
//       ts.end_date,
//       ts.priority,
//       ts.status,
//       ts.completion,
//       ts.progress,
//       t.title AS parent_title
//     FROM task_splits ts
//     JOIN tasks t ON ts.parent_task_id = t.id
//     WHERE ts.tl_emp_id = ?
//     ORDER BY ts.id DESC
//   `;

//   db.query(sql, [tlId], (err, results) => {
//     if (err) {
//       console.log(err);
//       return res.status(500).send(err);
//     }

//     res.json(results);
//   });
// });
// // TL delegates a sub-task to a member
// app.post("/tasks/delegate", (req, res) => {
//   const { parentTaskId, assigneeEmpIds, note, tlEmpId, endDate } = req.body;
//   const sql = `
//     INSERT INTO tasks (title, description, start_date, end_date, priority, assignment_type, assignee, created_by)
//     SELECT CONCAT('[SUB] ', title), ?, start_date, ?, priority, 'Multiple Employees', ?, ?
//     FROM tasks WHERE id = ?
//   `;
//   db.query(sql,
//     [note || "Delegated sub-task", endDate, JSON.stringify(assigneeEmpIds), tlEmpId, parentTaskId],
//     (err, result) => {
//       if (err) return res.status(500).send(err);
//       res.json({ message: "Delegated", taskId: result.insertId });
//     }
//   );
// });
// // TL delegates a sub-task to a member
// app.post("/tasks/delegate", (req, res) => {
//   const { parentTaskId, assigneeEmpIds, note, tlEmpId, endDate } = req.body;

//   if (!parentTaskId || !assigneeEmpIds?.length || !tlEmpId) {
//     return res.status(400).send("Invalid data");
//   }

//   const getParent = `SELECT * FROM tasks WHERE id = ?`;

//   db.query(getParent, [parentTaskId], (err, parentResult) => {
//     if (err) return res.status(500).send(err);

//     if (parentResult.length === 0) {
//       return res.status(404).send("Task not found");
//     }

//     const parent = parentResult[0];

//     const insertPromises = assigneeEmpIds.map((empId, index) => {
//       return new Promise((resolve, reject) => {

//         const sql = `
//           INSERT INTO task_splits (
//             parent_task_id,
//             tl_emp_id,
//             emp_id,
//             task_id,
//             subtask_title,
//             description,
//             start_date,
//             end_date,
//             priority,
//             status,
//             completion,
//             progress,
//             created_at
//           )
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
//         `;

//         db.query(
//           sql,
//           [
//             parent.id,
//             tlEmpId,
//             empId,
//             parent.id,
//             `[DELEGATED] ${parent.title}`,
//             note || parent.description,
//             parent.start_date,
//             endDate || parent.end_date,
//             parent.priority || "Medium",
//             "Pending",
//             0,
//             0
//           ],
//           (err, result) => {
//             if (err) return reject(err);
//             resolve(result);
//           }
//         );
//       });
//     });

//     Promise.all(insertPromises)
//       .then(() => {
//         res.json({
//           success: true,
//           message: "Delegated successfully 🚀"
//         });
//       })
//       .catch((err) => {
//         console.log(err);
//         res.status(500).send(err);
//       });
//   });
// });


// // 🔥 GET EMPLOYEE PERFORMANCE
// app.get("/employee/performance/:empId", (req, res) => {
//   const { empId } = req.params;

//   const sql = `
//     SELECT 
//       tp.task_id,
//       tp.overall_progress AS progress,
//       tp.kpi_score AS kpi,
//       t.title,
//       t.status

//     FROM task_progress tp

//     LEFT JOIN tasks t 
//       ON CAST(t.id AS CHAR) = CAST(tp.task_id AS CHAR)

//     WHERE tp.emp_id = ?
//   `;

//   db.query(sql, [empId], (err, tasks) => {
//     if (err) {
//       console.error(err);
//       return res.status(500).json(err);
//     }

//     console.log("🔥 FINAL DATA:", tasks);

//     const totalTasks = tasks.length;

//     const completed = tasks.filter(
//       t => Number(t.progress) === 100
//     ).length;

//     const avgProgress =
//       totalTasks > 0
//         ? Math.round(
//             tasks.reduce((s, t) => s + Number(t.progress || 0), 0) /
//             totalTasks
//           )
//         : 0;

//     const avgKpi =
//       totalTasks > 0
//         ? Math.round(
//             tasks.reduce((s, t) => s + Number(t.kpi || 0), 0) /
//             totalTasks
//           )
//         : 0;

//     res.json({
//       totalTasks,
//       completed,
//       avgProgress,
//       avgKpi,
//       tasks: tasks.map(t => ({
//         title: t.title || `Task #${t.task_id}`,
//         progress: Number(t.progress) || 0,
//         kpi: Number(t.kpi) || 0
//       }))
//     });
//   });
// });


// app.get("/performance/week-range", (req, res) => {
//   const today = new Date();

//   const day = today.getDay(); // 0 - Sunday
//   const diffToMonday = day === 0 ? -6 : 1 - day;

//   const start = new Date(today);
//   start.setDate(today.getDate() + diffToMonday);

//   const end = new Date(start);
//   end.setDate(start.getDate() + 6);

//   res.json({
//     start,
//     end
//   });
// });








// // ─────────────────────────────────────────────────────────────
// // SQL HELPER
// // ─────────────────────────────────────────────────────────────

// const query = (sql, params = []) =>
//   new Promise((resolve, reject) =>
//     db.query(sql, params, (err, results) =>
//       err ? reject(err) : resolve(results)
//     )
//   );


// // ─────────────────────────────────────────────────────────────
// // WEEKLY PERFORMANCE LEADERBOARD
// // GET /performance/weekly?start=2026-05-01&end=2026-05-07
// // ─────────────────────────────────────────────────────────────

// app.get("/performance/weekly", async (req, res) => {
//   const { start, end } = req.query;

//   if (!start || !end) {
//     return res.status(400).json({
//       error: "start and end query params are required",
//     });
//   }

//   try {
//     const dailyLogs = await query(
//       `
//       SELECT
//         dtp.emp_id,
//         u.name,
//         dtp.task_id,
//         DATE_FORMAT(dtp.log_date, '%Y-%m-%d') AS date,
//         dtp.progress
//       FROM daily_task_progress dtp
//       JOIN users u
//         ON u.empId = dtp.emp_id
//       WHERE dtp.log_date BETWEEN ? AND ?
//       `,
//       [start, end]
//     );

//     const byEmp = {};

//     dailyLogs.forEach((row) => {
//       if (!byEmp[row.emp_id]) {
//         byEmp[row.emp_id] = {
//           name: row.name,
//           byDate: {},
//         };
//       }

//       if (!byEmp[row.emp_id].byDate[row.date]) {
//         byEmp[row.emp_id].byDate[row.date] = [];
//       }

//       byEmp[row.emp_id].byDate[row.date].push({
//         progress: row.progress,
//       });
//     });

//     const leaderboard = Object.entries(byEmp).map(([empId, empData]) => {

//       const dailyData = Object.entries(empData.byDate).map(
//         ([date, tasks]) => ({
//           date,
//           dailyProgress: calcDailyProgress(tasks),
//         })
//       );

//       const {
//         weeklyPerformance,
//         workingDays,
//         daysWithData,
//       } = calcWeeklyPerformance(dailyData, start, end);

//       const { rating } = getKpiRating(weeklyPerformance);

//       return {
//         empId,
//         name: empData.name,
//         weeklyPerformance,
//         workingDays,
//         daysWithData,
//         progress: weeklyPerformance,
//         rating,
//       };
//     });

//     leaderboard.sort(
//       (a, b) => b.weeklyPerformance - a.weeklyPerformance
//     );

//     leaderboard.forEach((emp, index) => {
//       emp.rank = index + 1;
//     });

//     res.json(leaderboard);

//   } catch (err) {
//     console.log(err);

//     res.status(500).json({
//       error: err.message,
//     });
//   }
// });


// // ─────────────────────────────────────────────────────────────
// // TEAM PERFORMANCE
// // GET /performance/team
// // ─────────────────────────────────────────────────────────────

// app.get("/performance/team", async (req, res) => {

//   const { start, end } = req.query;

//   try {

//     const dailyLogs = await query(
//       `
//       SELECT
//         dtp.emp_id,
//         t.name AS team_name,
//         DATE_FORMAT(dtp.log_date, '%Y-%m-%d') AS date,
//         dtp.progress
//       FROM daily_task_progress dtp
//       JOIN team_members tm
//         ON tm.member_empId = dtp.emp_id
//       JOIN teams t
//         ON t.id = tm.team_id
//       WHERE dtp.log_date BETWEEN ? AND ?
//       `,
//       [start, end]
//     );

//     const byTeam = {};

//     dailyLogs.forEach((row) => {

//       if (!byTeam[row.team_name]) {
//         byTeam[row.team_name] = {};
//       }

//       if (!byTeam[row.team_name][row.emp_id]) {
//         byTeam[row.team_name][row.emp_id] = {};
//       }

//       if (!byTeam[row.team_name][row.emp_id][row.date]) {
//         byTeam[row.team_name][row.emp_id][row.date] = [];
//       }

//       byTeam[row.team_name][row.emp_id][row.date].push({
//         progress: row.progress,
//       });
//     });

//     const result = Object.entries(byTeam).map(([teamName, members]) => {

//       const performances = Object.values(members).map((byDate) => {

//         const dailyData = Object.entries(byDate).map(
//           ([date, tasks]) => ({
//             date,
//             dailyProgress: calcDailyProgress(tasks),
//           })
//         );

//         const { weeklyPerformance } =
//           calcWeeklyPerformance(dailyData, start, end);

//         return weeklyPerformance;
//       });

//       const teamAvg =
//         performances.length > 0
//           ? Math.round(
//               performances.reduce((a, b) => a + b, 0) /
//               performances.length
//             )
//           : 0;

//       return {
//         name: teamName,
//         progress: teamAvg,
//       };
//     });

//     res.json(result);

//   } catch (err) {

//     console.log(err);

//     res.status(500).json({
//       error: err.message,
//     });
//   }
// });


// // ─────────────────────────────────────────────────────────────
// // MONTHLY PERFORMANCE SINGLE EMPLOYEE
// // GET /performance/monthly/EMP001
// // ─────────────────────────────────────────────────────────────

// app.get("/performance/monthly/:empId", async (req, res) => {

//   const { empId } = req.params;

//   const today = new Date();

//   const year = parseInt(
//     req.query.year ?? today.getFullYear()
//   );

//   const month = parseInt(
//     req.query.month ?? today.getMonth()
//   );

//   try {

//     const weeks = getMonthWeeks(year, month);

//     const firstDay =
//       new Date(year, month, 1)
//         .toISOString()
//         .slice(0, 10);

//     const lastDay =
//       new Date(year, month + 1, 0)
//         .toISOString()
//         .slice(0, 10);

//     const dailyLogs = await query(
//       `
//       SELECT
//         DATE_FORMAT(log_date, '%Y-%m-%d') AS date,
//         progress
//       FROM daily_task_progress
//       WHERE emp_id = ?
//       AND log_date BETWEEN ? AND ?
//       `,
//       [empId, firstDay, lastDay]
//     );

//     const logsByDate = {};

//     dailyLogs.forEach((row) => {

//       if (!logsByDate[row.date]) {
//         logsByDate[row.date] = [];
//       }

//       logsByDate[row.date].push({
//         progress: row.progress,
//       });
//     });

//     const weeklyResults = weeks.map((week) => {

//       const dailyData = [];

//       const cursor = new Date(week.start);
//       const endDate = new Date(week.end);

//       while (cursor <= endDate) {

//         if (isWorkingDay(cursor)) {

//           const iso =
//             cursor.toISOString().slice(0, 10);

//           if (logsByDate[iso]) {

//             dailyData.push({
//               date: iso,
//               dailyProgress:
//                 calcDailyProgress(logsByDate[iso]),
//             });
//           }
//         }

//         cursor.setDate(cursor.getDate() + 1);
//       }

//       const {
//         weeklyPerformance,
//         workingDays,
//       } = calcWeeklyPerformance(
//         dailyData,
//         week.start,
//         week.end
//       );

//       const kpi =
//         getKpiRating(weeklyPerformance);

//       return {
//         weekNum: week.weekNum,
//         label: week.label,
//         weeklyPerformance,
//         workingDays,
//         rating: kpi.rating,
//       };
//     });

//     const {
//       monthlyPerformance,
//       weekCount,
//     } = calcMonthlyPerformance(weeklyResults);

//     const kpi =
//       getKpiRating(monthlyPerformance);

//     res.json({
//       empId,
//       year,
//       month,
//       monthlyPerformance,
//       weekCount,
//       rating: kpi.rating,
//       weeks: weeklyResults,
//     });

//   } catch (err) {

//     console.log(err);

//     res.status(500).json({
//       error: err.message,
//     });
//   }
// });


// // ─────────────────────────────────────────────────────────────
// // MONTHLY PERFORMANCE ALL EMPLOYEES
// // GET /performance/monthly-all
// // ─────────────────────────────────────────────────────────────

// app.get("/performance/monthly-all", async (req, res) => {

//   const today = new Date();

//   const year =
//     parseInt(req.query.year ?? today.getFullYear());

//   const month =
//     parseInt(req.query.month ?? today.getMonth());

//   try {

//     const employees = await query(
//       `
//       SELECT empId, name
//       FROM users
//       WHERE role = 'EMPLOYEE'
//       `
//     );

//     const firstDay =
//       new Date(year, month, 1)
//         .toISOString()
//         .slice(0, 10);

//     const lastDay =
//       new Date(year, month + 1, 0)
//         .toISOString()
//         .slice(0, 10);

//     const allLogs = await query(
//       `
//       SELECT
//         emp_id,
//         DATE_FORMAT(log_date, '%Y-%m-%d') AS date,
//         progress
//       FROM daily_task_progress
//       WHERE log_date BETWEEN ? AND ?
//       `,
//       [firstDay, lastDay]
//     );

//     const logsByEmp = {};

//     allLogs.forEach((row) => {

//       if (!logsByEmp[row.emp_id]) {
//         logsByEmp[row.emp_id] = {};
//       }

//       if (!logsByEmp[row.emp_id][row.date]) {
//         logsByEmp[row.emp_id][row.date] = [];
//       }

//       logsByEmp[row.emp_id][row.date].push({
//         progress: row.progress,
//       });
//     });

//     const weeks = getMonthWeeks(year, month);

//     const results = employees.map((emp) => {

//       const empLogs =
//         logsByEmp[emp.empId] ?? {};

//       const weeklyResults = weeks.map((week) => {

//         const dailyData = [];

//         const cursor = new Date(week.start);
//         const endDate = new Date(week.end);

//         while (cursor <= endDate) {

//           if (isWorkingDay(cursor)) {

//             const iso =
//               cursor.toISOString().slice(0, 10);

//             if (empLogs[iso]) {

//               dailyData.push({
//                 date: iso,
//                 dailyProgress:
//                   calcDailyProgress(empLogs[iso]),
//               });
//             }
//           }

//           cursor.setDate(cursor.getDate() + 1);
//         }

//         const { weeklyPerformance } =
//           calcWeeklyPerformance(
//             dailyData,
//             week.start,
//             week.end
//           );

//         return {
//           weeklyPerformance,
//         };
//       });

//       const {
//         monthlyPerformance,
//         weekCount,
//       } = calcMonthlyPerformance(weeklyResults);

//       const kpi =
//         getKpiRating(monthlyPerformance);

//       return {
//         empId: emp.empId,
//         name: emp.name,
//         monthlyPerformance,
//         weekCount,
//         rating: kpi.rating,
//       };
//     });

//     results.sort(
//       (a, b) =>
//         b.monthlyPerformance - a.monthlyPerformance
//     );

//     res.json(results);

//   } catch (err) {

//     console.log(err);

//     res.status(500).json({
//       error: err.message,
//     });
//   }
// });





// app.listen(5000, () => {
//   console.log("Server running on port 5000");
// });

const express    = require("express");
const cors       = require("cors");
const nodemailer = require("nodemailer");
const bcrypt     = require("bcryptjs");

require("dotenv").config();

const db               = require("./Config/db");
const authRoutes       = require("./routes/authRoute");
const dashboardRoutes  = require("./routes/dashboardRoute");
const {
  isWorkingDay,
  countWorkingDays,
  getWorkingDatesInRange,   // ← add this
  getKpiRating,
  calcDailyProgress,
  calcWeeklyPerformance,
  calcMonthlyPerformance,
  calcYearlyPerformance,    // ← also add this (used in yearly routes)
  getMonthWeeks,
    getTotalWeeksInMonth
} = require("./Utility/performanceUtility");




function buildProgressReport(records, overallProgress, kpiScore) {
  // Normalise records — your DB stores { date, progress }
  // The frontend also saves workLog / blocker, so handle both shapes
  const sorted = [...records]
    .map((r) => ({
      date:     String(r.date || "").split("T")[0],
      progress: Number(r.progress) || 0,
      workLog:  r.workLog  || r.work_log  || "",
      blocker:  r.blocker  || "",
    }))
    .filter((r) => r.date)
    .sort((a, b) => a.date.localeCompare(b.date));
 
  const logged    = sorted.filter((d) => d.progress > 0);
  const completed = sorted.filter((d) => d.progress === 100);
  const blockers  = sorted
    .filter((d) => d.blocker && d.blocker.trim())
    .map((d) => ({ date: d.date, blocker: d.blocker }));
 
  const avgDaily =
    logged.length > 0
      ? Math.round(logged.reduce((s, d) => s + d.progress, 0) / logged.length)
      : 0;
 
  // Trend: compare avg of first half vs second half of logged days
  let trend = "steady";
  if (logged.length >= 4) {
    const half          = Math.floor(logged.length / 2);
    const firstHalfAvg  = sorted.slice(0, half).reduce((s, d) => s + d.progress, 0) / half;
    const secondHalfAvg = sorted.slice(-half).reduce((s, d) => s + d.progress, 0) / half;
    if (secondHalfAvg > firstHalfAvg + 10)      trend = "improving";
    else if (secondHalfAvg < firstHalfAvg - 10) trend = "declining";
  }
 
  return {
    overallProgress: Number(overallProgress) || 0,
    kpiScore:        Number(kpiScore)        || 0,
    totalDays:       sorted.length,
    loggedDays:      logged.length,
    completedDays:   completed.length,
    averageDaily:    avgDaily,
    recentLogs:      sorted.slice(-5),   // last 5 days shown in modal chart
    blockers,
    trend,
    savedAt:         new Date().toISOString(),
  };
}
 

const app = express();
app.use(cors());
app.use(express.json());
app.use("/auth",      authRoutes);
app.use("/dashboard", dashboardRoutes);

const query = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.query(sql, params, (err, results) =>
      err ? reject(err) : resolve(results)
    )
  );
const generateId = (role, id) => {
  const paddedId = String(id).padStart(4, "0");
  if (role === "TL")       return `TL${paddedId}`;
  if (role === "EMPLOYEE") return `EMP${paddedId}`;
  if (role === "HR")       return `HR${paddedId}`;
  return `USR${paddedId}`;
};
// பழைய function-ஐ delete செய்து இதை வையுங்கள்
const generateRandomPassword = (name, empId) => {
  const namePart = name.replace(/\s+/g, "").slice(0, 4).toLowerCase();
  return `${namePart}${empId}`;
};  


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const getEmployeeTasksForDate = async (
  empId,
  targetDate
) => {

  // DIRECT TASKS

  const directTasks = await query(`
    SELECT
      t.id,
      t.title,
      t.priority,
      t.start_date,
      t.end_date,
      t.status,

      COALESCE(
        MAX(tp.progress),
        0
      ) AS progress

    FROM tasks t

    LEFT JOIN task_progress tp
      ON tp.task_id = t.id
      AND tp.emp_id = ?
      AND DATE(tp.log_date) = ?

    WHERE
    (
      t.assigned_to = ?

      OR JSON_SEARCH(
        t.assignee,
        'one',
        CAST(? AS CHAR),
        NULL,
        '$[*].empId'
      ) IS NOT NULL
    )

    AND DATE(t.start_date) <= ?
    AND DATE(t.end_date) >= ?

    GROUP BY t.id
  `, [
    empId,
    targetDate,

    empId,
    empId,

    targetDate,
    targetDate
  ]);

  // SPLIT TASKS

  const splitTasks = await query(`
    SELECT
      ts.id AS split_id,
      ts.parent_task_id,
      ts.title,
      ts.progress,
      ts.status,
      ts.start_date,
      ts.end_date

    FROM task_splits ts

    WHERE ts.employee_id = ?
    AND DATE(ts.start_date) <= ?
    AND DATE(ts.end_date) >= ?
  `, [
    empId,
    targetDate,
    targetDate
  ]);

  // MERGE

  const mergedTasks = [
    ...directTasks,
    ...splitTasks
  ];

  // REMOVE DUPLICATES

  return removeDuplicateTasks(
    mergedTasks
  );
};


const calculateDailyPerformance =
async (empId, targetDate) => {

  const tasks =
    await getEmployeeTasksForDate(
      empId,
      targetDate
    );

  let completedTasks = 0;
  let pendingTasks = 0;
  let overdueTasks = 0;

  for (const task of tasks) {

    const progress =
      Number(task.progress || 0);

    if (progress >= 100) {

      completedTasks++;

    } else {

      pendingTasks++;

      if (
        new Date(task.end_date)
        <
        new Date(targetDate)
      ) {
        overdueTasks++;
      }
    }
  }

  const totalTasks = tasks.length;

  const performance =
    totalTasks > 0
      ? Number(
          (
            completedTasks /
            totalTasks
          ) * 100
        ).toFixed(2)
      : 0;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    performance:
      Number(performance),
    tasks
  };
};


// CREATE USER
app.post("/users", async (req, res) => {
  const { name, email, role, designation } = req.body;

  console.log("Incoming:", req.body);

  try {


    const prefix =
      role === "TL" ? "TL" :
      role === "HR" ? "HR" : "EMP";

    db.query(
      `SELECT empId FROM users WHERE role = ? ORDER BY empId ASC`,
      [role],
      (err, idResult) => {
        if (err) {
          console.log(err);
          return res.status(500).json({ message: "ID fetch failed" });
        }

        let usedNumbers = [];
        idResult.forEach((item) => {
          const num = parseInt(item.empId.replace(prefix, ""));
          if (!isNaN(num)) usedNumbers.push(num);
        });

        let nextNumber = 1;
        while (usedNumbers.includes(nextNumber)) nextNumber++;

        const empId = prefix + String(nextNumber).padStart(3, "0");
        const rawPassword = generateRandomPassword(name, empId);

        db.query(
          `INSERT INTO users (empId, name, email, role, designation, password) VALUES (?, ?, ?, ?, ?, ?)`,
          [empId, name, email, role, designation, rawPassword],
          async (err2) => {
            if (err2) {
              console.error("INSERT ERROR:", err2);
              return res.status(500).json({
                message: err2.code === "ER_DUP_ENTRY"
                  ? "Email already exists"
                  : "Insert failed",
              });
            }

           const mailOptions = {
  from: `"TaskFlow HR" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Welcome to TaskFlow 🚀",
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: Arial, sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 20px 0;">
    <tr>
      <td align="center">
        <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border-radius: 18px; overflow: hidden; border: 1px solid #e2e8f0;">
          
          <tr>
            <td align="center" style="background: linear-gradient(135deg,#4f46e5,#7c3aed); padding: 40px 20px; color: #ffffff;">
              <h1 style="margin: 0; font-size: 28px;">Welcome to TaskFlow 🚀</h1>
              <p style="margin: 10px 0 0; opacity: 0.9; font-size: 14px;">Smart Task Management Platform</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px;">
              <h2 style="margin-top: 0; color: #0f172a;">Hi ${name},</h2>
              <p style="color: #475569; line-height: 1.6; font-size: 15px;">
                Your account has been successfully created in <strong>TaskFlow</strong>. Below are your login credentials.
              </p>

              <table width="100%" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin: 25px 0;" cellpadding="15">
                <tr><td width="30%" style="color: #64748b; font-weight: 600;">Employee ID</td><td style="font-weight: bold;">${empId}</td></tr>
                <tr><td style="color: #64748b; font-weight: 600;">Role</td><td style="font-weight: bold;">${role}</td></tr>
                <tr><td style="color: #64748b; font-weight: 600;">Designation</td><td>${designation || "N/A"}</td></tr>
                <tr><td style="color: #64748b; font-weight: 600;">Email</td><td>${email}</td></tr>
                <tr>
                  <td style="color: #64748b; font-weight: 600;">Password</td>
                  <td>
                    <span style="background: #eef2ff; color: #4338ca; padding: 6px 12px; border-radius: 6px; font-weight: bold; font-family: monospace;">${rawPassword}</span>
                  </td>
                </tr>
              </table>

              <table width="100%" style="background: #fff7ed; border: 1px solid #fdba74; border-radius: 10px;" cellpadding="15">
                <tr>
                  <td style="color: #9a3412; font-size: 14px; line-height: 1.5;">
                    🔐 <strong>Security Note:</strong> Please change your password immediately after your first login.
                  </td>
                </tr>
              </table>

              <p style="margin-top: 30px; color: #64748b; font-size: 14px;">
                Regards,<br/><strong>TaskFlow HR Team</strong>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
};

try {
  await transporter.sendMail(mailOptions);
  console.log("✅ Email sent");
} catch (mailErr) {
  console.error("MAIL ERROR:", mailErr);
}

            try {
              await transporter.sendMail(mailOptions);
              console.log("✅ Email sent");
            } catch (mailErr) {
              console.error("MAIL ERROR:", mailErr);
            }

            res.json({
              message: "User created successfully",
              empId,
              generatedPassword: rawPassword,
            });
          }
        );
      }
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// GET ALL USERS (excluding HR)
app.get("/users", (req, res) => {
  db.query(
    `SELECT * FROM users WHERE role != 'HR'`,
    (err, result) => {
      if (err) return res.send(err);
      res.send(result);
    }
  );
});

// GET USER BY ID
app.get("/get-user", async (req, res) => {
  try {
    const userId = req.query.id;

    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    const [user] = await db.query(
      `SELECT name, role FROM users WHERE id = ?`,
      [userId]
    );

    if (user.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET USERS LIST (EMPLOYEE + TL only)
app.get("/users/list", (req, res) => {
  db.query(
    `SELECT empId, name, role FROM users WHERE role IN ('EMPLOYEE', 'TL')`,
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.json(result);
    }
  );
});

// UPDATE USER (handles role change + empId regeneration)
app.put("/users/:empId", (req, res) => {
  const oldEmpId = req.params.empId;
  const { name, email, designation, role } = req.body;

  db.query(
    `SELECT * FROM users WHERE empId = ?`,
    [oldEmpId],
    (err, userResult) => {
      if (err) return res.status(500).json({ message: "Fetch user failed" });
      if (userResult.length === 0) return res.status(404).json({ message: "User not found" });

      const currentUser = userResult[0];
      const oldRole = currentUser.role;

      // Same role — simple update
      if (oldRole === role) {
        db.query(
          `UPDATE users SET name=?, email=?, designation=?, role=? WHERE empId=?`,
          [name, email, designation, role, oldEmpId],
          (err2) => {
            if (err2) return res.status(500).json({ message: "Update failed" });
            return res.json({ message: "User updated successfully", newEmpId: oldEmpId });
          }
        );
        return;
      }

      // Role changed — regenerate empId
      const prefix = role === "TL" ? "TL" : "EMP";

      db.query(
        `SELECT empId FROM users WHERE role = ?`,
        [role],
        (err3, idResult) => {
          if (err3) return res.status(500).json({ message: "ID generation failed" });

          let usedNumbers = [];
          idResult.forEach((item) => {
            const number = parseInt(item.empId.replace(prefix, ""));
            if (!isNaN(number)) usedNumbers.push(number);
          });

          let nextNumber = 1;
          while (usedNumbers.includes(nextNumber)) nextNumber++;

          const newEmpId = prefix + String(nextNumber).padStart(3, "0");

          db.query(
            `UPDATE users SET empId=?, name=?, email=?, designation=?, role=? WHERE empId=?`,
            [newEmpId, name, email, designation, role, oldEmpId],
            (err4) => {
              if (err4) return res.status(500).json({ message: "Update failed" });
              return res.json({ message: "User updated successfully", newEmpId });
            }
          );
        }
      );
    }
  );
});

// DELETE USER
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  db.query(`DELETE FROM users WHERE id=?`, [id], (err) => {
    if (err) return res.send(err);
    res.send("Deleted");
  });
});

// CREATE TEAM
app.post("/teams", (req, res) => {
  const { name, leader, members } = req.body;

  if (!name || !leader) {
    return res.status(400).json({ message: "Team name and leader are required" });
  }
db.query(
    `SELECT team_code FROM teams WHERE team_code IS NOT NULL AND team_code != '' ORDER BY id DESC LIMIT 1`,
    (codeErr, codeResult) => {
      if (codeErr) return res.status(500).json({ message: "Team code generation failed" });

      let nextNumber = 1;
      if (codeResult.length > 0) {
        const numericPart = parseInt(codeResult[0].team_code.replace("TEAM", ""));
        if (!isNaN(numericPart)) nextNumber = numericPart + 1;
      }

      const teamCode = "TEAM" + String(nextNumber).padStart(3, "0");

      db.query(
        `SELECT id FROM teams WHERE team_code = ?`,
        [teamCode],
        (checkErr, checkResult) => {
          if (checkErr) return res.status(500).json({ message: "Duplicate check failed" });
          if (checkResult.length > 0) {
            return res.status(400).json({ message: "Generated team code already exists" });
          }

          db.query(
            `INSERT INTO teams (name, team_code, leader_empId) VALUES (?, ?, ?)`,
            [name, teamCode, leader],
            (err, result) => {
              if (err) return res.status(500).json({ message: "Team insert failed" });

              const teamId = result.insertId;

              const uniqueMembers = [...new Set(members || [])];
              if (uniqueMembers.length === 0) {
                return res.json({ message: "Team created successfully ✅", teamCode });
              }

              const values = uniqueMembers.map((empId) => [teamId, empId]);
              db.query(
                `INSERT INTO team_members (team_id, member_empId) VALUES ?`,
                [values],
                (err2) => {
                  if (err2) return res.status(500).json({ message: "Members insert failed" });
                  res.json({ message: "Team created successfully ✅", teamCode });
                }
              );
            }
          );
        }
      );
    }
  );
});

// GET ALL TEAMS
app.get("/teams", (req, res) => {
  const sql = `
    SELECT
      t.id, t.name, t.team_code, t.leader_empId,
      u.name AS leaderName,
      tm.member_empId,
      m.name AS memberName
    FROM teams t
    LEFT JOIN users u        ON t.leader_empId = u.empId
    LEFT JOIN team_members tm ON t.id = tm.team_id
    LEFT JOIN users m        ON tm.member_empId = m.empId
    ORDER BY t.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Fetch failed" });

    const map = {};
    results.forEach((row) => {
      if (!map[row.id]) {
        map[row.id] = {
          id:           row.id,
          name:         row.name,
          team_code:    row.team_code,
          leader_empId: row.leader_empId,
          leaderName:   row.leaderName,
          members:      [],
        };
      }

      if (row.member_empId) {
        const alreadyExists = map[row.id].members.some(
          (m) => m.empId === row.member_empId
        );
        if (!alreadyExists) {
          map[row.id].members.push({ empId: row.member_empId, name: row.memberName });
        }
      }
    });

    res.json(Object.values(map));
  });
});

// UPDATE TEAM
app.put("/teams/:id", (req, res) => {
  const teamId = req.params.id;
  const { name, leader, members } = req.body;

  db.query(
    `UPDATE teams SET name=?, leader_empId=? WHERE id=?`,
    [name, leader, teamId],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });

      db.query(`DELETE FROM team_members WHERE team_id=?`, [teamId], (err2) => {
        if (err2) return res.status(500).json({ message: "Delete members failed" });

        const uniqueMembers = [...new Set(members || [])];
        if (uniqueMembers.length === 0) {
          return res.json({ message: "Team updated successfully ✅" });
        }

        const values = uniqueMembers.map((empId) => [teamId, empId]);
        db.query(
          `INSERT INTO team_members (team_id, member_empId) VALUES ?`,
          [values],
          (err3) => {
            if (err3) return res.status(500).json({ message: "Insert members failed" });
            res.json({ message: "Team updated successfully ✅" });
          }
        );
      });
    }
  );
});

// DELETE TEAM
app.delete("/teams/:id", (req, res) => {
  const teamId = req.params.id;

  db.query(`DELETE FROM team_members WHERE team_id=?`, [teamId], (err) => {
    if (err) return res.status(500).json({ message: "Delete members failed" });

    db.query(`DELETE FROM teams WHERE id=?`, [teamId], (err2) => {
      if (err2) return res.status(500).json({ message: "Delete team failed" });
      res.json({ message: "Team deleted successfully ✅" });
    });
  });
});

// CREATE TASK
app.post("/tasks/create", (req, res) => {
  const {
    title, description, startDate, endDate,
    priority, assignmentType, assignee,
    team_id, created_by, assigned_by, assignment_level,
  } = req.body;

  if (!title || !description) {
    return res.status(400).send("Title and Description required");
  }
  const weightage =
    priority === "High"   ? 3 :
    priority === "Medium" ? 2 : 1;
  const assigneeJson = JSON.stringify(assignee || []);
  db.query(`SELECT id FROM tasks ORDER BY id DESC LIMIT 1`, (err, result) => {
    if (err) return res.status(500).send(err);

    const nextId   = result.length > 0 ? result[0].id + 1 : 1;
    const taskCode = `TASK${String(nextId).padStart(3, "0")}`;
    const sql = `
      INSERT INTO tasks (
        id, task_code, title, description,
        start_date, end_date, priority, weightage,
        assignment_type, assignee, team_id,
        created_by, assigned_by, assignment_level
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(
      sql,
      [
        nextId, taskCode, title, description,
        startDate || null, endDate || null, priority, weightage,
        assignmentType, assigneeJson, team_id || null,
        created_by || null, assigned_by || null, assignment_level || "HR",
      ],
      (err2) => {
        if (err2) {
          console.error(err2);
          return res.status(500).send("Database error");
        }
        res.json({
          success: true,
          message: "Task created successfully 🚀",
          taskId: nextId,
          taskCode,
          priority,
          weightage,
        });
      }
    );
  });
});
// GET ALL TASKS (with real progress from task_progress)
app.get("/tasks", (req, res) => {
  const sql = `
    SELECT t.*, AVG(tp.overall_progress) AS real_progress
    FROM tasks t
    LEFT JOIN task_progress tp ON t.id = tp.task_id
    GROUP BY t.id
    ORDER BY t.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
const formatted = results.map((task) => {
      let assignees = [];
      try {
        const parsed = JSON.parse(task.assignee);
        assignees = Array.isArray(parsed)
          ? parsed.map((empId) => ({ empId, name: empId }))
          : [{ empId: parsed, name: parsed }];
      } catch {
        assignees = [];
      }

      const progress = task.real_progress != null ? Math.round(task.real_progress) : 0;
      const status   = progress === 100 ? "Completed" : progress > 0 ? "In Progress" : "Pending";

      return {
        ...task,
        task:      task.title,
        dateRange: `${task.start_date || "—"} → ${task.end_date || "—"}`,
        assignees,
        progress,
        status,
        team: task.assignment_type === "Entire Team" ? "Team" : "Custom",
      };
    });

    res.json(formatted);
  });
});
// GET TASKS — FULL (with daily progress per employee)
app.get("/tasks/full", (req, res) => {
  const sql = `
    SELECT 
      t.id, t.title, t.description, t.priority, t.assignment_type,
      t.start_date, t.end_date, t.assignee, t.team_id,
      tp.emp_id, tp.daily_progress, tp.overall_progress
    FROM tasks t
    LEFT JOIN task_progress tp ON t.id = tp.task_id
    ORDER BY t.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);

    // ── Collect unique team_ids from Entire Team tasks ──
    const teamIds = [...new Set(
      results
        .filter(r => r.assignment_type === "Entire Team" && r.team_id)
        .map(r => r.team_id)
    )];

    const getTeamMembers = (ids) => {
      return new Promise((resolve) => {
        if (!ids.length) return resolve({});

        db.query(
          `SELECT team_id, member_empId FROM team_members WHERE team_id IN (?)`,
          [ids],
          (err2, members) => {
            if (err2) return resolve({});

            const map = {};
            members.forEach(m => {
              if (!map[m.team_id]) map[m.team_id] = [];
              map[m.team_id].push(String(m.member_empId).trim());
            });
            resolve(map);
          }
        );
      });
    };

    getTeamMembers(teamIds).then((teamMembersMap) => {

      const tasksMap = {};

      results.forEach((row) => {

        // ── Parse assignee JSON (TL's empId list) ──
        let assigneesFromJson = [];
        try {
          const parsed = JSON.parse(row.assignee);
          assigneesFromJson = Array.isArray(parsed)
            ? parsed.map(e => String(e).trim())
            : [String(parsed).trim()];
        } catch {
          assigneesFromJson = row.assignee ? [String(row.assignee).trim()] : [];
        }

        // ── "Entire Team" → TL (from assignee JSON) + team members (from team_members table) ──
        let finalAssignees = [...assigneesFromJson];

        if (
          row.assignment_type === "Entire Team" &&
          row.team_id &&
          teamMembersMap[row.team_id]
        ) {
          // Merge TL + members, remove duplicates
          const merged = [
            ...assigneesFromJson,
            ...teamMembersMap[row.team_id]
          ];
          finalAssignees = [...new Set(merged)];
        }

        // ── Init task ──
        if (!tasksMap[row.id]) {
          tasksMap[row.id] = {
            id:          row.id,
            task:        row.title,
            description: row.description,
            priority:    row.priority,
            team:        row.assignment_type,
            start_date:  row.start_date,
            end_date:    row.end_date,
            assigneeMap: {},
          };
        }

        // ── Init each assignee with 0 progress ──
        finalAssignees.forEach((empId) => {
          const key = String(empId).trim();
          if (!tasksMap[row.id].assigneeMap[key]) {
            tasksMap[row.id].assigneeMap[key] = {
              empId:    key,
              progress: 0,
              daily:    [],
            };
          }

          // ── Fill progress if this DB row matches this empId ──
          if (row.emp_id && String(row.emp_id).trim() === key) {
            tasksMap[row.id].assigneeMap[key].progress = row.overall_progress || 0;
            try {
              const dailyRaw = JSON.parse(row.daily_progress || "[]");
              tasksMap[row.id].assigneeMap[key].daily = Array.isArray(dailyRaw)
                ? dailyRaw.map(d =>
                    typeof d === "object"
                      ? d
                      : { day: "-", date: "-", progress: d }
                  )
                : [];
            } catch {
              tasksMap[row.id].assigneeMap[key].daily = [];
            }
          }
        });
      });

      // ── Convert map → array ──
      const finalTasks = Object.values(tasksMap).map((task) => {
        const assignees = Object.values(task.assigneeMap);
        const { assigneeMap, ...rest } = task;
        return { ...rest, assignees };
      });

      res.json(finalTasks);
    });
  });
});
// GET TASKS BY ROLE
app.get("/tasks/user/:empId/:role", (req, res) => {
  const { empId } = req.params;
  const role = req.params.role.toUpperCase().trim();

  if (!role) return res.status(400).json({ message: "Role required" });

  if (role === "HR") {
    return db.query(`SELECT * FROM tasks`, (err, data) => {
      if (err) return res.status(500).send(err);
      res.json(data);
    });
  }

  if (role === "EMPLOYEE") {
    return db.query(`SELECT * FROM tasks`, (err, data) => {
      if (err) return res.status(500).send(err);

      const filtered = data.filter((task) => {
        try {
          return JSON.parse(task.assignee || "[]").includes(empId);
        } catch {
          return false;
        }
      });

      res.json(filtered);
    });
  }

  if (role === "TL") {
    const sql = `
      SELECT member_empId FROM team_members
      WHERE team_id IN (SELECT id FROM teams WHERE leader_empId = ?)
    `;

    return db.query(sql, [empId], (err, members) => {
      if (err) return res.status(500).send(err);

      const teamIds = members.map((m) => m.member_empId);

      db.query(`SELECT * FROM tasks`, (err2, tasks) => {
        if (err2) return res.status(500).send(err2);

        const filtered = tasks.filter((task) => {
          try {
            const list = JSON.parse(task.assignee || "[]");
            return list.some((id) => teamIds.includes(id));
          } catch {
            return false;
          }
        });

        res.json(filtered);
      });
    });
  }

  res.status(400).json({ message: "Invalid role", role });
});
app.get("/tasks/employee/:empId", (req, res) => {
  const { empId } = req.params;
// ── Fetch subtasks (task_splits) assigned to this employee ──
  const subtaskSql = `
    SELECT
      id,
      task_id,           -- ✅ parent task id — MUST be included
      sub_title AS title,
      description,
      start_date,
      end_date,
      priority,
      status,
      progress,
      'SUBTASK' AS type
    FROM task_splits
    WHERE emp_id = ?
  `;
  db.query(subtaskSql, [empId], (err, subtasks) => {
    if (err) return res.status(500).json({ message: "Database error", error: err });
 // ── Fetch all direct tasks ────────────────────────────────
    db.query(`SELECT * FROM tasks`, (err2, allDirectTasks) => {
      if (err2) return res.status(500).json({ message: "Database error", error: err2 });
 // Filter direct tasks where assignee list contains empId
      const directTasks = allDirectTasks.filter((task) => {
        try {
          return JSON.parse(task.assignee || "[]").includes(empId);
        } catch {
          return false;
        }
      });
 // ── Format subtasks — include task_id for frontend ───────
      const formattedSubtasks = subtasks.map((task) => ({
        id:          `subtask-${task.id}`,
        task_id:     task.task_id,        // ✅ parent task id (numeric)
        title:       task.title || "Untitled Subtask",
        description: task.description || "",
        start_date:  task.start_date,
        end_date:    task.end_date,
        priority:    task.priority || "Low",
        status:      task.status || "Pending",
        progress:    task.progress || 0,
        type:        "SUBTASK",
      }));
 // ── Format direct tasks ───────────────────────────────────
      // const formattedDirect = directTasks.map((task) => ({
      //   id:          `direct-${task.id}`,
      //   title:       task.title || "Untitled Task",
      //   description: task.description || "",
      //   start_date:  task.start_date,
      //   end_date:    task.end_date,
      //   priority:    task.priority || "Low",
      //   status:      task.status || "Pending",
      //   progress:    task.progress || 0,
      //   type:        "DIRECT",
      // }));


      const formattedDirect = directTasks.map((task) => ({
  id:          `direct-${task.id}`,
  title:       task.title || "Untitled Task",
  description: task.description || "",
  start_date:  task.start_date,
  end_date:    task.end_date,
  priority:    task.priority || "Low",
  status:      task.status || "Pending",
  progress:    task.progress || 0,
  type:        "DIRECT",
  assigned_by: task.assigned_by || task.created_by || null,  // ← இது மட்டும் add
}));
    // ── Combine and sort by start_date desc ──────────────────
      const combined = [...formattedSubtasks, ...formattedDirect].sort((a, b) => {
        const dateA = a.start_date ? new Date(a.start_date) : new Date(0);
        const dateB = b.start_date ? new Date(b.start_date) : new Date(0);
        return dateB - dateA;
      });
 
      res.json(combined);
    });
  });
});
// GET TASKS FOR TL (direct + team)
app.get("/tasks/tl-only/:empId", (req, res) => {
  const { empId } = req.params;

  db.query(`SELECT id FROM teams WHERE leader_empId = ?`, [empId], (err, teams) => {
    if (err) return res.status(500).send(err);

    if (teams.length === 0) {
      return db.query(
        `SELECT * FROM tasks WHERE assignee LIKE ? ORDER BY id DESC`,
        [`%${empId}%`],
        (err2, result) => {
          if (err2) return res.status(500).send(err2);
          res.json(result);
        }
      );
    }
    const teamIds = teams.map((t) => t.id);
    db.query(
      `SELECT member_empId FROM team_members WHERE team_id IN (?)`,
      [teamIds],
      (err2, members) => {
        if (err2) return res.status(500).send(err2);

        const memberIds = members.map((m) => m.member_empId);

        db.query(`SELECT * FROM tasks ORDER BY id DESC`, (err3, tasks) => {
          if (err3) return res.status(500).send(err3);

          const filtered = tasks.filter((task) => {
            try {
              const assignees = JSON.parse(task.assignee || "[]");
              if (assignees.includes(empId)) return true;
              if (
                task.assignment_type === "Entire Team" &&
                assignees.some((id) => memberIds.includes(id))
              ) return true;
              return false;
            } catch {
              return false;
            }
          });

          res.json(filtered);
        });
      }
    );
  });
});

// GET HR-ASSIGNED TASKS FOR TL
app.get("/tasks/hr-assigned/:empId", (req, res) => {
  const { empId } = req.params;

  db.query(
    `SELECT * FROM tasks WHERE assignment_type = 'Entire Team' ORDER BY id DESC`,
    (err, tasks) => {
      if (err) return res.status(500).send(err);

      const filtered = tasks.filter((task) => {
        try {
          const assignees = task.assignee?.startsWith("[")
            ? JSON.parse(task.assignee)
            : [task.assignee];
          return assignees.includes(empId);
        } catch {
          return false;
        }
      });

      res.json(filtered);
    }
  );
});

// GET TASKS FOR TL (directly assigned)
app.get("/tasks/tl/:empId", (req, res) => {
  const { empId } = req.params;

  db.query(`SELECT * FROM tasks ORDER BY id DESC`, (err, tasks) => {
    if (err) return res.status(500).send(err);

    const filtered = tasks.filter((task) => {
      try {
        return JSON.parse(task.assignee || "[]").includes(empId);
      } catch {
        return false;
      }
    });

    res.json(filtered);
  });
});

// GET SUBTASKS FOR EMPLOYEE
app.get("/tasks/subtasks/:empId", (req, res) => {
  const { empId } = req.params;

  const sql = `
    SELECT ts.id, t.title, t.description, t.start_date, t.end_date,
           t.priority, ts.sub_title, ts.status, 'SUBTASK' as type
    FROM task_splits ts
    JOIN tasks t ON t.id = ts.task_id
    WHERE ts.assigned_to = ?
  `;

  db.query(sql, [empId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// GET TL OVERVIEW OF DELEGATED SUBTASKS
app.get("/tasks/tl-overview/:tlId", (req, res) => {
  const { tlId } = req.params;

  const sql = `
    SELECT ts.id, ts.parent_task_id, ts.tl_emp_id, ts.emp_id,
           ts.sub_title AS subtask_title, ts.description, ts.start_date, ts.end_date,
           ts.priority, ts.status, ts.completion, ts.progress,
           t.title AS parent_title
    FROM task_splits ts
    JOIN tasks t ON ts.parent_task_id = t.id
    WHERE ts.tl_emp_id = ?
    ORDER BY ts.id DESC
  `;

  db.query(sql, [tlId], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// GET EXTENSION REQUESTS FOR EMPLOYEE
app.get("/tasks/extension-requests/:empId", (req, res) => {
  const { empId } = req.params;

  const sql = `
    SELECT r.*, t.title
    FROM task_extension_requests r
    JOIN tasks t ON r.task_id = t.id
    WHERE r.emp_id = ?
    ORDER BY r.created_at DESC
  `;

  db.query(sql, [empId], (err, data) => {
    if (err) return res.status(500).send(err);
    res.send(data);
  });
});

// GET DAILY PROGRESS — TASK LEVEL
app.get("/tasks/daily-progress/task/:taskId/:empId", (req, res) => {
  const { taskId, empId } = req.params;
 
  // Get the parent task row for ground truth
  const taskSql = `SELECT id, status, start_date, end_date FROM tasks WHERE id = ? LIMIT 1`;
 
  db.query(taskSql, [taskId], (taskErr, taskRows) => {
    if (taskErr) return res.status(500).json(taskErr);
 
    const task = taskRows && taskRows[0] ? taskRows[0] : null;
 
    const progressSql = `
      SELECT daily_progress, overall_progress, kpi_score, status
      FROM task_progress
      WHERE task_id = ? AND emp_id = ?
      LIMIT 1
    `;
 
    db.query(progressSql, [taskId, empId], (err, result) => {
      if (err) return res.status(500).json(err);
 
      // ── CASE 1: task_progress row EXISTS ─────────────────────
      if (result && result.length > 0) {
        const row = result[0];
        let parsedProgress = [];
        try { parsedProgress = JSON.parse(row.daily_progress || "[]"); } catch {}
 
        const isLocked =
          Number(row.overall_progress) >= 100 ||
          row.status === "Completed" ||
          (task && task.status === "Completed");
 
        return res.json({
          dailyProgress:   parsedProgress,
          overallProgress: row.overall_progress || 0,
          kpi:             row.kpi_score || 0,
          isLocked,
        });
      }
 
      // ── CASE 2: NO task_progress row — task force-completed ──
      if (task && task.status === "Completed") {
        // Build synthetic daily progress at 100%
        let syntheticDaily = [];
        if (task.start_date && task.end_date) {
          const start  = new Date(task.start_date);
          const end    = new Date(task.end_date);
          let cursor   = new Date(start);
          let count    = 0;
          while (cursor <= end && count < 14) {
            const iso = `${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,"0")}-${String(cursor.getDate()).padStart(2,"0")}`;
            syntheticDaily.push({ date: iso, progress: 100 });
            cursor.setDate(cursor.getDate() + 1);
            count++;
          }
        }
 
        return res.json({
          dailyProgress:   syntheticDaily,
          overallProgress: 100,
          kpi:             100,
          isLocked:        true,
        });
      }
 // ── CASE 3: Nothing — fresh task, no progress yet ────────
      return res.json({
        dailyProgress:   [],
        overallProgress: 0,
        kpi:             0,
        isLocked:        false,
      });
    });
  });
});
app.get("/tasks/daily-progress/subtask/:subTaskId/:empId", (req, res) => {
  const { subTaskId, empId } = req.params;
 
  // First get the subtask row itself so we always have ground truth
  const subtaskSql = `
    SELECT id, progress, status, start_date, end_date
    FROM task_splits
    WHERE id = ?
    LIMIT 1
  `;
 
  db.query(subtaskSql, [subTaskId], (subtaskErr, subtaskRows) => {
    if (subtaskErr) return res.status(500).json(subtaskErr);
 
    const subtask = subtaskRows && subtaskRows[0] ? subtaskRows[0] : null;
 
    // Now try task_progress
    const progressSql = `
      SELECT tp.daily_progress, tp.overall_progress, ts.end_date, ts.status
      FROM task_progress tp
      LEFT JOIN task_splits ts ON tp.sub_task_id = ts.id
      WHERE tp.emp_id = ? AND tp.sub_task_id = ?
    `;
 
    db.query(progressSql, [empId, subTaskId], (err, result) => {
      if (err) return res.status(500).json(err);
 
      // ── CASE 1: task_progress row EXISTS ─────────────────────
      if (result && result.length > 0) {
        const row     = result[0];
        const today   = new Date(); today.setHours(0, 0, 0, 0);
        const endDate = row.end_date ? new Date(row.end_date) : null;
        if (endDate) endDate.setHours(0, 0, 0, 0);
 
        const isLocked =
          Number(row.overall_progress) === 100 ||
          row.status === "Completed" ||
          (subtask && subtask.status === "Completed") ||
          (endDate && endDate < today);
 
        let parsedDaily = [];
        try { parsedDaily = JSON.parse(row.daily_progress || "[]"); } catch {}
 
        return res.json({
          dailyProgress:   parsedDaily,
          overallProgress: Number(row.overall_progress) || 0,
          isLocked,
        });
      }
      // Use task_splits.progress + task_splits.status as source of truth
      if (subtask) {
        const subtaskProgress = Number(subtask.progress) || 0;
        const isCompleted     = subtask.status === "Completed" || subtaskProgress === 100;
 
        const today   = new Date(); today.setHours(0, 0, 0, 0);
        const endDate = subtask.end_date ? new Date(subtask.end_date) : null;
        if (endDate) endDate.setHours(0, 0, 0, 0);
 
        // Build synthetic daily progress array from task date range
        // so UI shows filled bars instead of empty skeleton
        let syntheticDaily = [];
        if (isCompleted && subtask.start_date && subtask.end_date) {
          const start   = new Date(subtask.start_date);
          const end     = new Date(subtask.end_date);
          let   cursor  = new Date(start);
          let   count   = 0;
          while (cursor <= end && count < 14) {
            const iso = `${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,"0")}-${String(cursor.getDate()).padStart(2,"0")}`;
            syntheticDaily.push({ date: iso, progress: subtaskProgress });
            cursor.setDate(cursor.getDate() + 1);
            count++;
          }
        }
 return res.json({
          dailyProgress:   syntheticDaily,
          overallProgress: subtaskProgress,
          isLocked:        isCompleted || (endDate && endDate < today),
        });
      }
 
      // ── CASE 3: Nothing found at all ─────────────────────────
      return res.json({ dailyProgress: [], overallProgress: 0, isLocked: false });
    });
  });
});

// GET DAILY PROGRESS (legacy route)
app.get("/tasks/daily-progress/:taskId/:empId", (req, res) => {
  const { taskId, empId } = req.params;

  db.query(
    `SELECT daily_progress FROM task_progress WHERE task_id = ? AND emp_id = ?`,
    [taskId, empId],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.length === 0) return res.json(null);
      res.json(JSON.parse(result[0].daily_progress));
    }
  );
});

// UPDATE DAILY PROGRESS
app.post("/tasks/update-daily", (req, res) => {
  const { empId, taskId, subTaskId, dailyProgress, overallProgress } = req.body;

  const safeOverallProgress = Math.min(100, Math.max(0, Number(overallProgress) || 0));

  const formattedProgress = (dailyProgress || []).map((item) => ({
    date:     item.date,
    progress: Math.min(100, Math.max(0, Number(item.progress) || 0)),
  }));

  const workedDays       = formattedProgress.filter((d) => d.progress > 0).length;
  const totalDays        = formattedProgress.length || 1;
  const consistencyScore = Math.round((workedDays / totalDays) * 100);

  db.query(`SELECT end_date FROM tasks WHERE id = ?`, [taskId], (err, taskResult) => {
    if (err) return res.status(500).json(err);

    let deadlineScore = 100;
    if (taskResult[0]?.end_date && new Date() > new Date(taskResult[0].end_date)) {
      deadlineScore = 50;
    }

    const kpiScore = Math.round(
      safeOverallProgress * 0.5 +
      consistencyScore    * 0.3 +
      deadlineScore       * 0.2
    );

    const status =
      safeOverallProgress >= 100 ? "Completed" :
      safeOverallProgress > 0    ? "In Progress" : "Pending";

    const sql = `
      INSERT INTO task_progress (emp_id, task_id, sub_task_id, daily_progress, overall_progress, kpi_score)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        daily_progress   = VALUES(daily_progress),
        overall_progress = VALUES(overall_progress),
        kpi_score        = VALUES(kpi_score)
    `;

    db.query(
      sql,
      [empId, taskId, subTaskId || null, JSON.stringify(formattedProgress), safeOverallProgress, kpiScore],
      (err2) => {
        if (err2) return res.status(500).json(err2);

        db.query(`UPDATE tasks SET status=? WHERE id=?`, [status, taskId]);

        if (subTaskId) {
          db.query(`UPDATE task_splits SET status=?, progress=? WHERE id=?`, [status, safeOverallProgress, subTaskId]);
        } else {
          db.query(`UPDATE task_splits SET status=?, progress=? WHERE task_id=?`, [status, safeOverallProgress, taskId]);
        }

        res.json({
          success:         true,
          kpi:             kpiScore,
          overallProgress: safeOverallProgress,
          status,
          message:         "Updated successfully 🚀",
        });
      }
    );
  });
});
// UPDATE TASK STATUS (mark subtask complete)
app.put("/tasks/update-status/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    `UPDATE task_splits SET status = 'Completed', progress = 100 WHERE id = ?`,
    [id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});
// UPDATE TASK
app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, description, startDate, endDate, priority, assignee, assignmentType } = req.body;

  const sql = `
    UPDATE tasks
    SET title=?, description=?, start_date=?, end_date=?,
        priority=?, assignee=?, assignment_type=?
    WHERE id=?
  `;

  db.query(
    sql,
    [title, description, startDate, endDate, priority, JSON.stringify(assignee || []), assignmentType, id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Updated");
    }
  );
});

// DELETE TASK
app.delete("/tasks/:id", (req, res) => {
  const taskId = req.params.id;

  db.query(`DELETE FROM task_splits WHERE parent_task_id=?`, [taskId], (err) => {
    if (err) return res.status(500).send(err);

    db.query(`DELETE FROM tasks WHERE id=?`, [taskId], (err2) => {
      if (err2) return res.status(500).send(err2);
      res.send("Deleted");
    });
  });
});

// SPLIT TASK (TL delegates to team members)
app.post("/tasks/split", (req, res) => {
  const { taskId, splits, tlEmpId } = req.body;

  if (!taskId || !splits?.length || !tlEmpId) {
    return res.status(400).send("Invalid data");
  }

  db.query(`SELECT * FROM tasks WHERE id = ?`, [taskId], (err, parentResult) => {
    if (err) return res.status(500).send(err);
    if (parentResult.length === 0) return res.status(404).send("Task not found");

    const parentTask = parentResult[0];

    const insertPromises = splits.map((split) =>
      new Promise((resolve, reject) => {
        const sql = `
          INSERT INTO task_splits (
            parent_task_id, parent_task_code, tl_emp_id, emp_id, task_id,
            sub_title, description, start_date, end_date, priority,
            status, completion, progress, created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;

        db.query(
          sql,
          [
            parentTask.id, parentTask.task_code, tlEmpId, split.emp_id,
            parentTask.id, split.title, parentTask.description,
            split.start_date || parentTask.start_date,  // ✅ frontend date, fallback to parent
            split.end_date   || parentTask.end_date,    // ✅ frontend date, fallback to parent
            parentTask.priority || "Medium", "Pending", 0, 0,
          ],
          (insertErr, result) => {
            if (insertErr) return reject(insertErr);
            resolve(result);
          }
        );
      })
    );

    Promise.all(insertPromises)
      .then(() => {
        db.query(`UPDATE tasks SET status='Delegated' WHERE id=?`, [taskId]);
        res.json({ success: true, message: "Tasks delegated successfully 🚀" });
      })
      .catch((error) => {
        console.log(error);
        res.status(500).send(error);
      });
  });
});

// ASSIGN TASK (to team members via task_assignments table)
app.post("/tasks/assign", (req, res) => {
  const { taskId, assigneeEmpIds, tlEmpId } = req.body;

  const values = assigneeEmpIds.map((empId) => [taskId, empId, tlEmpId]);

  db.query(
    `INSERT INTO task_assignments (task_id, emp_id, assigned_by) VALUES ?`,
    [values],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.json({ message: "Task assigned to team successfully", inserted: result.affectedRows });
    }
  );
});

// GET TEAM TASKS (assigned by TL)
app.get("/tasks/team/:tlEmpId", (req, res) => {
  const { tlEmpId } = req.params;

  const sql = `
    SELECT t.id, t.title, t.description, t.priority, t.start_date, t.end_date,
           ta.emp_id, ta.status
    FROM tasks t
    JOIN task_assignments ta ON t.id = ta.task_id
    WHERE ta.assigned_by = ?
  `;

  db.query(sql, [tlEmpId], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});
// CREATE EXTENSION REQUEST
app.post("/extension-requests", (req, res) => {
  let { taskId, empId, reason, requestedEndDate } = req.body;

  if (!taskId || !empId || !reason || !requestedEndDate) {
    return res.status(400).json({ message: "All fields are required." });
  }

  taskId = taskId.toString().replace(/^(direct-|subtask-)/, "");

  const sql = `
    INSERT INTO task_extensions (task_id, emp_id, reason, requested_end_date, status, created_at)
    VALUES (?, ?, ?, ?, 'PENDING', NOW())
  `;

  db.query(sql, [taskId, empId, reason, requestedEndDate], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true, id: result.insertId });
  });
});

// GET ALL EXTENSION REQUESTS (HR)
app.get("/extension-requests", (req, res) => {
  const sql = `
    SELECT id, task_id, emp_id, reason, requested_end_date, status, created_at
    FROM task_extensions
    ORDER BY id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});
// APPROVE EXTENSION REQUEST
app.post("/approve-extension", (req, res) => {
  const { requestId } = req.body;

  db.query(
    `SELECT * FROM task_extensions WHERE id = ? AND status = 'PENDING'`,
    [requestId],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      if (rows.length === 0) return res.status(404).json({ message: "Request not found" });

      const reqData = rows[0];

      db.query(
        `UPDATE tasks SET end_date = ? WHERE id = ?`,
        [reqData.requested_end_date, reqData.task_id],
        (err2) => {
          if (err2) return res.status(500).json(err2);

          db.query(`UPDATE task_extensions SET status='APPROVED' WHERE id=?`, [requestId]);
          res.json({ success: true });
        }
      );
    }
  );
});
// REJECT EXTENSION REQUEST
app.post("/reject-extension", (req, res) => {
  const { requestId } = req.body;

  db.query(
    `UPDATE task_extensions SET status = 'REJECTED' WHERE id = ? AND status = 'PENDING'`,
    [requestId],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Request not found or already processed." });
      }
      res.json({ success: true });
    }
  );
});
// GET NOTIFICATIONS FOR USER
app.get("/notifications/:userId", (req, res) => {
  const { userId } = req.params;

  db.query(
    `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
    [userId],
    (err, results) => {
      if (err) return res.status(500).send(err);
      res.json(results);
    }
  );
});


app.post("/daily-reports", (req, res) => {
  const { empId, taskId, reportDate, reportText, progress, workLog, blocker } = req.body;

  if (!empId || !taskId || !reportDate || !reportText) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql = `
    INSERT INTO daily_reports
      (emp_id, task_id, report_date, report_text, progress, work_log, blocker, status, report_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'employee')
    ON DUPLICATE KEY UPDATE
      report_text = VALUES(report_text),
      progress    = VALUES(progress),
      work_log    = VALUES(work_log),
      blocker     = VALUES(blocker),
      status      = 'pending',
      tl_comment  = NULL
  `;

  db.query(
    sql,
    [empId, taskId, reportDate, reportText, progress || 0, workLog || "", blocker || ""],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error", error: err });
      res.json({ success: true, id: result.insertId });
    }
  );
});

app.get("/daily-reports/task/:taskId/all", (req, res) => {
  const { taskId } = req.params;

  const sql = `
    SELECT
      dr.id, dr.emp_id, dr.task_id, dr.report_date,
      dr.report_text, dr.work_log, dr.blocker,
      dr.progress, dr.status, dr.tl_comment, dr.created_at,
      u.name AS emp_name
    FROM daily_reports dr
    LEFT JOIN users u ON u.empId = dr.emp_id
    WHERE CAST(dr.task_id AS CHAR) = CAST(? AS CHAR)
      AND dr.report_type = 'employee'
    ORDER BY dr.status ASC, dr.report_date DESC
  `;

  db.query(sql, [taskId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err });
    res.json(result);
  });
});
app.patch("/daily-reports/:reportId/review", (req, res) => {
  const { reportId } = req.params;
  const { tlId, comment } = req.body;

  const sql = `
    UPDATE daily_reports
    SET status = 'reviewed', tl_comment = ?, reviewed_by = ?
    WHERE id = ? AND report_type = 'employee'
  `;

  db.query(sql, [comment || null, tlId || null, reportId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Report not found" });
    res.json({ success: true });
  });
});

app.get("/daily-reports/task/:taskId/employee/:empId", (req, res) => {
  const { taskId, empId } = req.params;

  const sql = `
    SELECT id, emp_id, task_id, report_date, report_text,
           work_log, blocker, progress, status, tl_comment, created_at
    FROM daily_reports
    WHERE task_id = ? AND emp_id = ? AND report_type = 'employee'
    ORDER BY report_date DESC
  `;

  db.query(sql, [taskId, empId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err });
    res.json(result);
  });
});


app.post("/daily-reports/tl", (req, res) => {
  const { tlId, taskId, reportDate, reportText, teamSummary, progress } = req.body;

  if (!tlId || !taskId || !reportDate || !reportText) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql = `
    INSERT INTO daily_reports
      (emp_id, task_id, report_date, report_text, team_summary, progress, status, report_type)
    VALUES (?, ?, ?, ?, ?, ?, 'pending', 'tl')
    ON DUPLICATE KEY UPDATE
      report_text  = VALUES(report_text),
      team_summary = VALUES(team_summary),
      progress     = VALUES(progress),
      status       = 'pending',
      hr_comment   = NULL
  `;

  db.query(
    sql,
    [tlId, taskId, reportDate, reportText, teamSummary || "", progress || 0],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error", error: err });
      res.json({ success: true, id: result.insertId });
    }
  );
});

// TL gets own reports for a task
app.get("/daily-reports/tl/task/:taskId/employee/:tlId", (req, res) => {
  const { taskId, tlId } = req.params;

  const sql = `
    SELECT id, emp_id, task_id, report_date, report_text,
           team_summary, progress, status, hr_comment, created_at
    FROM daily_reports
    WHERE task_id = ? AND emp_id = ? AND report_type = 'tl'
    ORDER BY report_date DESC
  `;

  db.query(sql, [taskId, tlId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err });
    res.json(result);
  });
});

// ═══════════════════════════════════════════════
// EXTENSION REQUESTS (new table — not task_extensions)
// ═══════════════════════════════════════════════

// Submit extension request (Emptask + Tltask frontend calls)
app.post("/extension-requests", (req, res) => {
  let { taskId, empId, reason, requestedEndDate, extensionDayNumber, penaltyApplied } = req.body;

  if (!taskId || !empId) {
    return res.status(400).json({ message: "taskId and empId are required" });
  }

  // Strip frontend prefixes
  taskId = taskId.toString().replace(/^(direct-|subtask-)/, "");

  const sql = `
    INSERT INTO extension_requests
      (task_id, emp_id, reason, requested_end_date, extension_day_number, penalty_applied, status)
    VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `;

  db.query(
    sql,
    [taskId, empId, reason || "", requestedEndDate || null,
     extensionDayNumber || 1, penaltyApplied ? 1 : 0],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error", error: err });
      res.json({ success: true, id: result.insertId });
    }
  );
});

// MARK NOTIFICATION AS READ
app.put("/notifications/read/:id", (req, res) => {
  db.query(
    `UPDATE notifications SET is_read = TRUE WHERE id = ?`,
    [req.params.id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.json({ message: "Marked as read" });
    }
  );
});
app.get('/performance/week-range', (req, res) => {
  const today = new Date();
  const dow   = today.getDay();
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
 
  const start = new Date(today);
  start.setDate(today.getDate() + diffToMonday);
 
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
 
  res.json({ start, end });
});
 
app.get('/performance/weekly', async (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({
      error: 'start and end query params are required'
    });
  }

  try {

    const rows = await query(`
      SELECT
        tp.emp_id,
        tp.daily_progress,
        u.name,
        u.role
      FROM task_progress tp
      JOIN users u ON u.empId = tp.emp_id
      WHERE u.role IN ('EMPLOYEE', 'TL')
    `);

    const workingDates = getWorkingDatesInRange(start, end);
    const totalWorkingDays = workingDates.length;

    const byEmp = {};

    rows.forEach((row) => {

      if (!byEmp[row.emp_id]) {
        byEmp[row.emp_id] = {
          name: row.name,
          role: row.role,
          dailyMap: {}
        };
      }

      let daily = [];

      try {
        daily = JSON.parse(row.daily_progress || '[]');
      } catch {}

      daily.forEach((entry) => {

        if (!workingDates.includes(entry.date)) return;

        if (!byEmp[row.emp_id].dailyMap[entry.date]) {
          byEmp[row.emp_id].dailyMap[entry.date] = {
            total: 0,
            tasks: 0
          };
        }

        byEmp[row.emp_id].dailyMap[entry.date].total += Number(entry.progress) || 0;

        byEmp[row.emp_id].dailyMap[entry.date].tasks += 1;
      });
    });

    const leaderboard = Object.entries(byEmp).map(([empId, emp]) => {

      let weeklyTotal = 0;

      Object.values(emp.dailyMap).forEach((day) => {

        const dailyAverage =
          day.tasks > 0
            ? day.total / day.tasks
            : 0;

        weeklyTotal += dailyAverage;
      });

      const weeklyPerformance =
        totalWorkingDays > 0
          ? Math.round(weeklyTotal / totalWorkingDays)
          : 0;

      const { rating } = getKpiRating(weeklyPerformance);

      return {
        empId,
        name: emp.name,
        role: emp.role,
        weeklyPerformance,
        progress: weeklyPerformance,
        workingDays: totalWorkingDays,
        daysWithData: Object.keys(emp.dailyMap).length,
        rating,
      };
    });

    leaderboard.sort(
      (a, b) => b.weeklyPerformance - a.weeklyPerformance
    );

    leaderboard.forEach((emp, i) => {
      emp.rank = i + 1;
    });

    res.json(leaderboard);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message
    });
  }
});
 
// GET TEAM PERFORMANCE
app.get('/performance/team', async (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({
      error: 'start and end query params are required'
    });
  }

  try {
    const rows = await query(`
      SELECT
        t.name AS team_name,
        tm.member_empId AS emp_id,
        tp.daily_progress
      FROM teams t
      JOIN team_members tm
        ON tm.team_id = t.id
      LEFT JOIN task_progress tp
        ON tp.emp_id = tm.member_empId
    `);

    const workingDates = getWorkingDatesInRange(start, end);

    const teamMap = {};

    rows.forEach((row) => {
      if (!teamMap[row.team_name]) {
        teamMap[row.team_name] = {};
      }

      if (!teamMap[row.team_name][row.emp_id]) {
        teamMap[row.team_name][row.emp_id] = {
          dailyMap: {} // date -> progress (capped)
        };
      }

      let daily = [];
      try {
        daily = JSON.parse(row.daily_progress || '[]');
      } catch {
        daily = [];
      }

      daily.forEach((entry) => {
        if (workingDates.includes(entry.date)) {

          // 🔥 CAP at 100 per day (IMPORTANT FIX)
          const capped = Math.min(Number(entry.progress) || 0, 100);

          teamMap[row.team_name][row.emp_id].dailyMap[entry.date] = capped;
        }
      });
    });

    const result = Object.entries(teamMap).map(([teamName, members]) => {

      const employeeScores = Object.values(members).map((emp) => {

        const totalDays = workingDates.length;

        const sum = Object.values(emp.dailyMap).reduce((a, b) => a + b, 0);

        // ✅ average per working day
        return totalDays > 0 ? Math.round(sum / totalDays) : 0;
      });

      const teamAvg =
        employeeScores.length > 0
          ? Math.round(
              employeeScores.reduce((a, b) => a + b, 0) /
              employeeScores.length
            )
          : 0;

      return {
        name: teamName,
        progress: teamAvg,
        totalMembers: employeeScores.length
      };
    });

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// GET MONTHLY PERFORMANCE — SINGLE EMPLOYEE
app.get('/performance/monthly/:empId', async (req, res) => {

  const { empId } = req.params;

  const today = new Date();

  const year = parseInt(
    req.query.year ?? today.getFullYear()
  );

  const month = parseInt(
    req.query.month ?? today.getMonth()
  );

  try {

    const firstDay =
      new Date(year, month, 1)
        .toISOString()
        .slice(0, 10);

    const lastDay =
      new Date(year, month + 1, 0)
        .toISOString()
        .slice(0, 10);

    const rows = await query(
      `
      SELECT daily_progress
      FROM task_progress
      WHERE emp_id = ?
      `,
      [empId]
    );

    // date -> daily progress
    const dailyMap = {};

    rows.forEach((row) => {

      let daily = [];

      try {
        daily = JSON.parse(row.daily_progress || '[]');
      } catch {
        daily = [];
      }

      daily.forEach((entry) => {

        if (
          entry.date >= firstDay &&
          entry.date <= lastDay
        ) {

          // same date repeated na latest overwrite
          dailyMap[entry.date] =
            Number(entry.progress) || 0;
        }
      });
    });

    // WORKING DAYS
    const workingDates =
      getWorkingDatesInRange(firstDay, lastDay);

    const totalWorkingDays =
      workingDates.length;

    let totalProgress = 0;
    let daysWithData = 0;

    workingDates.forEach((date) => {

      const progress = dailyMap[date] || 0;

      totalProgress += progress;

      if (progress > 0) {
        daysWithData++;
      }
    });

    // FINAL MONTHLY %
    const monthlyPerformance =
      totalWorkingDays > 0
        ? Math.round(
            totalProgress / totalWorkingDays
          )
        : 0;

    const kpi =
      getKpiRating(monthlyPerformance);

    // WEEKLY BREAKDOWN
    const weeks =
      getMonthWeeks(year, month);

    const weeklyResults =
      weeks.map((week) => {

        const weekDates =
          getWorkingDatesInRange(
            week.start,
            week.end
          );

        let weekTotal = 0;
        let weekDaysWithData = 0;

        weekDates.forEach((date) => {

          const progress =
            dailyMap[date] || 0;

          weekTotal += progress;

          if (progress > 0) {
            weekDaysWithData++;
          }
        });

        const weeklyPerformance =
          week.workingDays > 0
            ? Math.round(
                weekTotal / week.workingDays
              )
            : 0;

        return {
          weekNum: week.weekNum,
          label: week.label,
          start: week.start,
          end: week.end,
          weeklyPerformance,
          workingDays: week.workingDays,
          daysWithData: weekDaysWithData,
          rating:
            getKpiRating(
              weeklyPerformance
            ).rating
        };
      });

    res.json({
      empId,
      year,
      month,

      monthlyPerformance,
 totalWeeksInMonth: weeks.length, 
      totalWorkingDays,
      totalProgress,
      daysWithData,

      rating: kpi.rating,

      weeks: weeklyResults
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});
 app.get('/performance/yearly/:empId', async (req, res) => {
  const { empId } = req.params;
  const year      = parseInt(req.query.year ?? new Date().getFullYear());
 
  try {
    const firstDay = new Date(year, 0, 1).toISOString().slice(0, 10);
    const lastDay  = new Date(year, 11, 31).toISOString().slice(0, 10);
 
    // Fetch all task_progress rows for this employee for the whole year
    const rows = await query(
      `SELECT daily_progress FROM task_progress WHERE emp_id = ?`,
      [empId]
    );
 
    // Build flat date → dailyProgress map for the full year
    const dailyProgressMap = {};
    rows.forEach((row) => {
      let daily = [];
      try { daily = JSON.parse(row.daily_progress || '[]'); } catch {}
      daily.forEach((entry) => {
        if (entry.date >= firstDay && entry.date <= lastDay) {
          if (dailyProgressMap[entry.date] === undefined) {
            dailyProgressMap[entry.date] = [];
          }
          dailyProgressMap[entry.date].push(Number(entry.progress) || 0);
        }
      });
    });
 
    // Collapse multi-entry dates to a single daily average
    const flatMap = {};
    Object.entries(dailyProgressMap).forEach(([date, arr]) => {
      flatMap[date] = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    });
 
    // ── YEARLY CALCULATION ────────────────────────────────────
    // Σ(daily%) ÷ total working days in year
    const workingDates     = getWorkingDatesInRange(firstDay, lastDay);
    const totalWorkingDays = workingDates.length;
    let   totalProgress    = 0;
    let   daysWithData     = 0;
 
    workingDates.forEach((iso) => {
      const p = flatMap[iso] ?? 0;
      totalProgress += p;
      if (p > 0) daysWithData++;
    });
 
    const yearlyPerformance = totalWorkingDays > 0
      ? Math.round(totalProgress / totalWorkingDays)
      : 0;
 
    const kpi = getKpiRating(yearlyPerformance);
 
    // ── MONTHLY BREAKDOWN (for chart / detail display) ────────
    // Each month uses the same direct formula scoped to its days
    const MONTH_NAMES = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December',
    ];
 
    const months = Array.from({ length: 12 }, (_, monthIdx) => {
      const mFirst = new Date(year, monthIdx, 1).toISOString().slice(0, 10);
      const mLast  = new Date(year, monthIdx + 1, 0).toISOString().slice(0, 10);
      const mDates = getWorkingDatesInRange(mFirst, mLast);
 
      let mTotal = 0;
      let mDaysWithData = 0;
      mDates.forEach((iso) => {
        const p = flatMap[iso] ?? 0;
        mTotal += p;
        if (p > 0) mDaysWithData++;
      });
 
      const monthlyPerformance = mDates.length > 0
        ? Math.round(mTotal / mDates.length)
        : 0;
 
      return {
        month:              monthIdx,
        monthName:          MONTH_NAMES[monthIdx],
        monthlyPerformance,
        totalWorkingDays:   mDates.length,
        daysWithData:       mDaysWithData,
        rating:             getKpiRating(monthlyPerformance).rating,
      };
    });
 
    res.json({
      empId,
      year,
      yearlyPerformance,
      totalWorkingDays,
      daysWithData,
      totalProgress,
      monthCount:  daysWithData,   // kept for frontend compat
      rating:      kpi.rating,
      months,
    });
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
app.get("/performance/daily/:empId", async (req, res) => {
  const { empId } = req.params;
  const today = new Date();
  const year  = parseInt(req.query.year  ?? today.getFullYear());
  const month = parseInt(req.query.month ?? today.getMonth());

  try {
    const firstDay = new Date(year, month, 1).toISOString().slice(0, 10);
    const lastDay  = new Date(year, month + 1, 0).toISOString().slice(0, 10);

    const rows = await query(
      `SELECT daily_progress FROM task_progress WHERE emp_id = ?`,
      [empId]
    );

    // Flatten all entries, keyed by date
    const logsByDate = {};
    rows.forEach((row) => {
      let daily = [];
      try { daily = JSON.parse(row.daily_progress || "[]"); } catch {}
      daily.forEach((entry) => {
        if (entry.date >= firstDay && entry.date <= lastDay) {
          if (!logsByDate[entry.date]) logsByDate[entry.date] = [];
          logsByDate[entry.date].push(Number(entry.progress) || 0);
        }
      });
    });

    const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const days = [];
    const cursor = new Date(year, month, 1);

    while (cursor.getMonth() === month) {
      const iso       = cursor.toISOString().slice(0, 10);
      const sunday    = cursor.getDay() === 0;
      const thirdSat  = (() => {
        if (cursor.getDay() !== 6) return false;
        let count = 0;
        for (let d = 1; d <= cursor.getDate(); d++)
          if (new Date(year, month, d).getDay() === 6) count++;
        return count === 3;
      })();
      const working   = !sunday && !thirdSat;
      const entries   = logsByDate[iso] || [];

      // Since existing data has no morning/afternoon split,
      // treat the average of all entries for the day as the daily performance
      const dailyPerformance = working && entries.length
        ? Math.round(entries.reduce((a, b) => a + b, 0) / entries.length)
        : null;

      days.push({
        date:            iso,
        dayName:         DAYS[cursor.getDay()],
        isWorkingDay:    working,
        isSunday:        sunday,
        isThirdSaturday: thirdSat,
        hasData:         dailyPerformance !== null,
        morningAvg:      null,   // no slot data in current schema
        afternoonAvg:    null,   // no slot data in current schema
        dailyPerformance,
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    res.json({ empId, year, month, days });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET MONTHLY PERFORMANCE — ALL EMPLOYEES
app.get('/performance/monthly-all', async (req, res) => {
  const today = new Date();
  const year  = parseInt(req.query.year  ?? today.getFullYear());
  const month = parseInt(req.query.month ?? today.getMonth());
 
  try {
    const employees = await query(
      `SELECT empId, name, role FROM users WHERE role IN ('EMPLOYEE', 'TL')`
    );
 
    const firstDay = new Date(year, month, 1).toISOString().slice(0, 10);
    const lastDay  = new Date(year, month + 1, 0).toISOString().slice(0, 10);
 
    const allRows = await query(
      `SELECT emp_id, daily_progress FROM task_progress`
    );
 
    // Group: emp_id → date → [progress values]
    const logsByEmp = {};
    allRows.forEach((row) => {
      let daily = [];
      try { daily = JSON.parse(row.daily_progress || '[]'); } catch {}
      daily.forEach((entry) => {
        if (entry.date >= firstDay && entry.date <= lastDay) {
          if (!logsByEmp[row.emp_id]) logsByEmp[row.emp_id] = {};
          if (!logsByEmp[row.emp_id][entry.date]) logsByEmp[row.emp_id][entry.date] = [];
          logsByEmp[row.emp_id][entry.date].push(Number(entry.progress) || 0);
        }
      });
    });
 
    // Working dates for the month (shared denominator)
    const workingDates     = getWorkingDatesInRange(firstDay, lastDay);
    const totalWorkingDays = workingDates.length;
 
    const results = employees.map((emp) => {
      const empLogs = logsByEmp[emp.empId] || {};
      let totalProgress = 0;
      let daysWithData  = 0;
 
      workingDates.forEach((iso) => {
        const arr = empLogs[iso];
        const p   = arr
          ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
          : 0;
        totalProgress += p;
        if (p > 0) daysWithData++;
      });
 
      const monthlyPerformance = totalWorkingDays > 0
        ? Math.round(totalProgress / totalWorkingDays)
        : 0;
 
      const kpi = getKpiRating(monthlyPerformance);
 
      return {
        empId:              emp.empId,
        name:               emp.name,
        monthlyPerformance,
        totalWorkingDays,
        daysWithData,
        weekCount:          daysWithData, // compat
        rating:             kpi.rating,
      };
    });
 
    results.sort((a, b) => b.monthlyPerformance - a.monthlyPerformance);
    results.forEach((r, i) => { r.rank = i + 1; });
 
    res.json(results);
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// GET EMPLOYEE PERFORMANCE SUMMARY
app.get("/employee/performance/:empId", (req, res) => {
  const { empId } = req.params;

  const sql = `
    SELECT tp.task_id, tp.overall_progress AS progress, tp.kpi_score AS kpi,
           t.title, t.status
    FROM task_progress tp
    LEFT JOIN tasks t ON CAST(t.id AS CHAR) = CAST(tp.task_id AS CHAR)
    WHERE tp.emp_id = ?
  `;

  db.query(sql, [empId], (err, tasks) => {
    if (err) return res.status(500).json(err);

    const totalTasks  = tasks.length;
    const completed   = tasks.filter((t) => Number(t.progress) === 100).length;
    const avgProgress = totalTasks > 0
      ? Math.round(tasks.reduce((s, t) => s + Number(t.progress || 0), 0) / totalTasks) : 0;
    const avgKpi = totalTasks > 0
      ? Math.round(tasks.reduce((s, t) => s + Number(t.kpi || 0), 0) / totalTasks) : 0;

    res.json({
      totalTasks,
      completed,
      avgProgress,
      avgKpi,
      tasks: tasks.map((t) => ({
        title:    t.title || `Task #${t.task_id}`,
        progress: Number(t.progress) || 0,
        kpi:      Number(t.kpi) || 0,
      })),
    });
  });
});
app.get("/dashboard/:empId", (req, res) => {
  const { empId } = req.params;

  db.query(`SELECT name, role FROM users WHERE empId = ?`, [empId], (err, userRes) => {
    if (err) return res.status(500).send(err);

    const user = userRes[0] || { name: "Unknown", role: "EMPLOYEE" };

    db.query(`SELECT * FROM tasks`, (err2, tasks) => {
      if (err2) return res.status(500).send(err2);

      const myTasks = tasks.filter((task) => {
        try {
          const list = JSON.parse(task.assignee || "[]");
          return Array.isArray(list) ? list.includes(empId) : list === empId;
        } catch {
          return false;
        }
      });

      const totalTasks        = myTasks.length;
      const individualTaskIds = myTasks.filter((t) => t.assignment_type === "Single Employee").map((t) => t.id);
      const teamTaskIds       = myTasks.filter((t) => ["Multiple Employees", "Entire Team"].includes(t.assignment_type)).map((t) => t.id);

      db.query(
        `SELECT task_id, daily_progress, overall_progress, kpi_score, task_score FROM task_progress WHERE emp_id = ?`,
        [empId],
        (err3, progressRows) => {
          if (err3) return res.status(500).send(err3);

          const isCompleted = (row, ids) =>
            ids.includes(row.task_id) && (
              Number(row.overall_progress) >= 75 ||
              (() => {
                try {
                  const daily = JSON.parse(row.daily_progress || "[]");
                  const last  = daily[daily.length - 1];
                  return last && Number(last.progress) === 100;
                } catch { return false; }
              })()
            );

          const individualCompleted = progressRows.filter((r) => isCompleted(r, individualTaskIds)).length;
          const individualPending   = Math.max(individualTaskIds.length - individualCompleted, 0);
          const teamCompleted       = progressRows.filter((r) => teamTaskIds.includes(r.task_id) && Number(r.overall_progress) >= 75).length;
          const teamPending         = Math.max(teamTaskIds.length - teamCompleted, 0);

          // Build weekly chart
          let allDailyEntries = [];
          progressRows.forEach((row) => {
            try {
              JSON.parse(row.daily_progress || "[]").forEach((d) => {
                allDailyEntries.push(Number(d.progress) || 0);
              });
            } catch {}
          });

          const weeks = [[], [], [], []];
          allDailyEntries.forEach((val, i) => {
            weeks[Math.min(Math.floor(i / 7), 3)].push(val);
          });

          const chart = weeks.map((week, i) => {
            const avg = week.length
              ? Math.round(week.reduce((a, b) => a + b, 0) / week.length)
              : 0;
            return { name: `W${i + 1}`, completion: avg, productivity: Math.max(avg - 5, 0), hasData: week.length > 0 };
          });

          const weeksWithData = chart.filter((w) => w.hasData);
          const performance   = weeksWithData.length
            ? Math.round(weeksWithData.reduce((sum, w) => sum + w.completion, 0) / weeksWithData.length)
            : 0;

          const avgKpi      = progressRows.length > 0
            ? Math.round(progressRows.reduce((sum, r) => sum + (Number(r.kpi_score) || 0), 0) / progressRows.length) : 0;
          const totalTaskScore = progressRows.reduce((sum, r) => sum + (Number(r.task_score) || 0), 0);

          const completedTasks = progressRows.filter((row) => {
            if (Number(row.overall_progress) >= 75) return true;
            try {
              const daily = JSON.parse(row.daily_progress || "[]");
              const last  = daily[daily.length - 1];
              return last && Number(last.progress) === 100;
            } catch { return false; }
          }).length;

          const pendingTasks = Math.max(totalTasks - completedTasks, 0);

          db.query(
            `SELECT DISTINCT t.id, t.name FROM teams t
             LEFT JOIN team_members tm ON t.id = tm.team_id
             WHERE t.leader_empId = ? OR tm.member_empId = ?`,
            [empId, empId],
            (err4, teamRes) => {
              if (err4) return res.status(500).send(err4);

              const teamNames = teamRes.map((t) => t.name);

              let award = "No Award", badge = "🥉", performanceLevel = "Average", teamRank = 3;
              if (performance >= 90) { award = "Star Performer";    badge = "🏆"; performanceLevel = "Excellent"; teamRank = 1; }
              else if (performance >= 75) { award = "Best Contributor"; badge = "🥈"; performanceLevel = "Good";      teamRank = 2; }
              else if (performance >= 50) { award = "Active Performer"; badge = "🥉"; performanceLevel = "Average";   teamRank = 3; }
              else                        { award = "Needs Improvement"; badge = "⚠️"; performanceLevel = "Low";       teamRank = 4; }

              res.json({
                user:  { name: user.name, designation: user.role },
                stats: {
                  totalTasks, completedTasks, pendingTasks,
                  individualTasks: individualTaskIds.length, individualCompleted, individualPending,
                  teamTasks: teamTaskIds.length, teamCompleted, teamPending,
                  performance, avgKpi, totalTaskScore: Number(totalTaskScore.toFixed(2)),
                  attendance: 96, workStatus: teamNames.length > 0 ? "Team Based" : "Individual",
                },
                chart,
                team: {
                  name:             teamNames.length > 0 ? teamNames.join(", ") : "No Team",
                  contribution:     performance || 0,
                  award, badge, performanceLevel, teamRank,
                },
              });
            }
          );
        }
      );
    });
  });
});
app.get("/reports/:empId", async (req, res) => {

  const { empId } = req.params;

  try {

    const [rows] = await db.query(
      `
      SELECT
        r.id,
        r.file_name AS name,
        r.week,
        r.date,

        COUNT(t.id) AS total_tasks,

        SUM(
          CASE
            WHEN t.status = 'COMPLETED'
            THEN 1
            ELSE 0
          END
        ) AS completed_tasks

      FROM reports r

      LEFT JOIN tasks t
        ON t.week = r.week
        AND t.assigned_to = r.emp_id

      WHERE r.emp_id = ?

      GROUP BY
        r.id,
        r.file_name,
        r.week,
        r.date

      ORDER BY r.date DESC
      `,
      [empId]
    );

    // completion percentage
    const formatted = rows.map((row) => {

      const totalTasks =
        Number(row.total_tasks) || 0;

      const completedTasks =
        Number(row.completed_tasks) || 0;

      const completionPercentage =
        totalTasks > 0
          ? Math.round(
              (completedTasks / totalTasks) * 100
            )
          : 0;

      return {
        ...row,

        total_tasks: totalTasks,
        completed_tasks: completedTasks,

        completionPercentage
      };
    });

    res.json(formatted);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});
function countWorkingDaysBetween(start, end) {
  let count = 0;
  const cur = new Date(start);
  cur.setHours(0, 0, 0, 0);
  const e = new Date(end);
  e.setHours(0, 0, 0, 0);
  while (cur <= e) {
    if (isWorkingDay(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}
function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate(); // month is 0-indexed
}
function isFutureDate(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(isoDate);
  d.setHours(0, 0, 0, 0);
  return d > today;
}
app.get(
  "/performance/kpi/:empId",
  async (req, res) => {

    try {

      const { empId } = req.params;

      const today = new Date();

      const year =
        Number(
          req.query.year ||
          today.getFullYear()
        );

      const month =
        Number(
          req.query.month ||
          today.getMonth()
        );

      const monthStart =
        new Date(year, month, 1);

      const monthEnd =
        new Date(year, month + 1, 0);

      // TODAY DAILY

      const todayISO =
        today.toISOString().split("T")[0];

      const daily =
        await calculateDailyPerformance(
          empId,
          todayISO
        );

      // WEEKLY

      const weekStart =
        new Date(today);

      const day =
        weekStart.getDay();

      const diff =
        day === 0
          ? 6
          : day - 1;

      weekStart.setDate(
        weekStart.getDate() - diff
      );

      const weekEnd =
        new Date(weekStart);

      weekEnd.setDate(
        weekEnd.getDate() + 6
      );

      const workingWeekDates =
        getWorkingDatesBetween(
          weekStart,
          weekEnd
        );

      let weeklySum = 0;

      for (const date of workingWeekDates) {

        const d =
          await calculateDailyPerformance(
            empId,
            date
          );

        weeklySum += d.performance;
      }

      const weeklyPerformance =
        workingWeekDates.length
          ? Number(
              (
                weeklySum /
                workingWeekDates.length
              ).toFixed(2)
            )
          : 0;

      // MONTHLY

      const workingMonthDates =
        getWorkingDatesBetween(
          monthStart,
          monthEnd
        );

      let monthlySum = 0;

      for (const date of workingMonthDates) {

        const d =
          await calculateDailyPerformance(
            empId,
            date
          );

        monthlySum += d.performance;
      }

      const monthlyPerformance =
        workingMonthDates.length
          ? Number(
              (
                monthlySum /
                workingMonthDates.length
              ).toFixed(2)
            )
          : 0;

      // YEARLY

      const yearStart =
        new Date(year, 0, 1);

      const yearEnd =
        new Date(year, 11, 31);

      const workingYearDates =
        getWorkingDatesBetween(
          yearStart,
          yearEnd
        );

      let yearlySum = 0;

      for (const date of workingYearDates) {

        const d =
          await calculateDailyPerformance(
            empId,
            date
          );

        yearlySum += d.performance;
      }

      const yearlyPerformance =
        workingYearDates.length
          ? Number(
              (
                yearlySum /
                workingYearDates.length
              ).toFixed(2)
            )
          : 0;

      // FINAL RESPONSE

      return res.json({

        success: true,

        empId,

        kpi: {

          dailyPerformance:
            daily.performance,

          weeklyPerformance,

          monthlyPerformance,

          yearlyPerformance,

          rating:
            getKpiRating(
              monthlyPerformance
            )
        },

        metrics: {

          totalTasks:
            daily.totalTasks,

          completedTasks:
            daily.completedTasks,

          pendingTasks:
            daily.pendingTasks,

          overdueTasks:
            daily.overdueTasks
        }
      });

    } catch (err) {

      console.error(err);

      return res.status(500).json({
        error: err.message
      });
    }
  }
);
app.get("/performance/kpi-all", async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year  = parseInt(req.query.year  ?? today.getFullYear());
  const month = parseInt(req.query.month ?? today.getMonth());

  if (month < 0 || month > 11) {
    return res.status(400).json({ error: "month must be 0-11" });
  }

  try {
    // Fetch all employees (TL + EMPLOYEE)
    const employees = await query(
      `SELECT empId, name, role FROM users WHERE role IN ('TL','EMPLOYEE') ORDER BY name ASC`
    );

    const yearStart = `${year}-01-01`;
    const yearEnd   = `${year}-12-31`;

    // Fetch ALL progress rows for this year in one query
    const allRows = await query(
      `SELECT
         emp_id,
         DATE_FORMAT(log_date, '%Y-%m-%d') AS date,
         AVG(COALESCE(progress, 0))        AS daily_progress
       FROM daily_task_progress
       WHERE log_date BETWEEN ? AND ?
         AND log_date <= CURDATE()
       GROUP BY emp_id, date`,
      [yearStart, yearEnd]
    );

    // Group by emp_id
    const rowsByEmp = {};
    allRows.forEach(r => {
      if (!rowsByEmp[r.emp_id]) rowsByEmp[r.emp_id] = {};
      rowsByEmp[r.emp_id][r.date] = Number(r.daily_progress) || 0;
    });

    // Helpers
    const totalDaysInMonth = daysInMonth(year, month);
    const totalDaysInYear  = (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 366 : 365;

    const monthStart = new Date(year, month, 1);
    const monthEnd   = new Date(year, month + 1, 0);

    // Week range (Monday–Sunday of today's week)
    const weekStart = new Date(today);
    const dow       = today.getDay();
    weekStart.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const totalWorkingDaysInWeek = countWorkingDaysBetween(weekStart, weekEnd);

    // Build KPI per employee
    const results = employees.map(emp => {
      const byDate = rowsByEmp[emp.empId] || {};

      // Daily
      const todayISO      = today.toISOString().slice(0, 10);
      const dailyProgress = byDate[todayISO] ?? null;

      // Weekly
      let weekSum = 0;
      const wc = new Date(weekStart);
      while (wc <= weekEnd) {
        const iso = wc.toISOString().slice(0, 10);
        if (!isFutureDate(iso) && isWorkingDay(wc)) weekSum += byDate[iso] ?? 0;
        wc.setDate(wc.getDate() + 1);
      }
      const weeklyAvg = totalWorkingDaysInWeek > 0
        ? parseFloat((weekSum / totalWorkingDaysInWeek).toFixed(2)) : 0;

      // Monthly
      let monthSum = 0;
      const mc = new Date(monthStart);
      while (mc <= monthEnd) {
        const iso = mc.toISOString().slice(0, 10);
        if (!isFutureDate(iso)) monthSum += byDate[iso] ?? 0;
        mc.setDate(mc.getDate() + 1);
      }
      const monthlyAvg = parseFloat((monthSum / totalDaysInMonth).toFixed(2));

      // Yearly
      let yearSum = 0;
      Object.entries(byDate).forEach(([d, p]) => {
        if (d.startsWith(`${year}`) && !isFutureDate(d)) yearSum += p;
      });
      const yearlyAvg = parseFloat((yearSum / totalDaysInYear).toFixed(2));

      // Efficiency
      const workedEntries = Object.entries(byDate).filter(([d, p]) =>
        d.startsWith(`${year}`) && p > 0 && !isFutureDate(d)
      );
      const totalWorkedDays   = workedEntries.length;
      const workedSum         = workedEntries.reduce((s, [, p]) => s + p, 0);
      const efficiencyScore   = totalWorkedDays > 0
        ? parseFloat((workedSum / totalWorkedDays).toFixed(2)) : 0;

      return {
        empId:         emp.empId,
        name:          emp.name,
        role:          emp.role,
        kpi: {
          dailyProgress,
          weeklyAvg,
          monthlyAvg,
          yearlyAvg,
          efficiencyScore,
        },
        meta: {
          totalWorkingDaysInWeek,
          totalDaysInMonth,
          totalDaysInYear,
          totalWorkedDays,
        },
      };
    });

    // Sort by monthlyAvg desc
    results.sort((a, b) => b.kpi.monthlyAvg - a.kpi.monthlyAvg);
    results.forEach((r, i) => { r.rank = i + 1; });

    res.json({ year, month, employees: results });

  } catch (err) {
    console.error("KPI-all route error:", err);
    res.status(500).json({ error: err.message });
  }
});
app.get('/performance/yearly/:empId', async (req, res) => {

  const { empId } = req.params;

  const year = parseInt(
    req.query.year ?? new Date().getFullYear()
  );

  try {

    const firstDay =
      new Date(year, 0, 1)
        .toISOString()
        .slice(0, 10);

    const lastDay =
      new Date(year, 11, 31)
        .toISOString()
        .slice(0, 10);

    const rows = await query(
      `
      SELECT daily_progress
      FROM task_progress
      WHERE emp_id = ?
      `,
      [empId]
    );

    // date -> progress
    const dailyMap = {};

    rows.forEach((row) => {

      let daily = [];

      try {
        daily = JSON.parse(row.daily_progress || '[]');
      } catch {
        daily = [];
      }

      daily.forEach((entry) => {

        if (
          entry.date >= firstDay &&
          entry.date <= lastDay
        ) {

          // latest overwrite
          dailyMap[entry.date] =
            Number(entry.progress) || 0;
        }
      });
    });

    // WORKING DAYS
    const workingDates =
      getWorkingDatesInRange(firstDay, lastDay);

    const totalWorkingDays =
      workingDates.length;

    let totalProgress = 0;
    let daysWithData = 0;

    workingDates.forEach((date) => {

      const progress =
        dailyMap[date] || 0;

      totalProgress += progress;

      if (progress > 0) {
        daysWithData++;
      }
    });

    // FINAL YEARLY %
    const yearlyPerformance =
      totalWorkingDays > 0
        ? Math.round(
            totalProgress / totalWorkingDays
          )
        : 0;

    const kpi =
      getKpiRating(yearlyPerformance);
    const MONTH_NAMES = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December'
    ];

    const months = Array.from(
      { length: 12 },
      (_, monthIdx) => {

        const monthStart =
          new Date(year, monthIdx, 1)
            .toISOString()
            .slice(0, 10);

        const monthEnd =
          new Date(year, monthIdx + 1, 0)
            .toISOString()
            .slice(0, 10);

        const monthDates =
          getWorkingDatesInRange(
            monthStart,
            monthEnd
          );

        let monthTotal = 0;
        let monthDaysWithData = 0;

        monthDates.forEach((date) => {

          const progress =
            dailyMap[date] || 0;

          monthTotal += progress;

          if (progress > 0) {
            monthDaysWithData++;
          }
        });

        const monthlyPerformance =
          monthDates.length > 0
            ? Math.round(
                monthTotal / monthDates.length
              )
            : 0;

        return {
          month: monthIdx,
          monthName: MONTH_NAMES[monthIdx],

          monthlyPerformance,

          totalWorkingDays:
            monthDates.length,

          daysWithData:
            monthDaysWithData,

          rating:
            getKpiRating(
              monthlyPerformance
            ).rating
        };
      }
    );

    res.json({
      empId,
      year,

      yearlyPerformance,

      totalWorkingDays,
      totalProgress,
      daysWithData,

      rating: kpi.rating,

      months
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});
app.get('/performance/yearly-all', async (req, res) => {
  const year = parseInt(req.query.year ?? new Date().getFullYear());
 
  try {
    const employees = await query(
      `SELECT empId, name, role FROM users WHERE role IN ('EMPLOYEE', 'TL')`
    );
 
    const firstDay = new Date(year, 0, 1).toISOString().slice(0, 10);
    const lastDay  = new Date(year, 11, 31).toISOString().slice(0, 10);
 
    const allRows = await query(
      `SELECT emp_id, daily_progress FROM task_progress`
    );
 
    const logsByEmp = {};
    allRows.forEach((row) => {
      let daily = [];
      try { daily = JSON.parse(row.daily_progress || '[]'); } catch {}
      daily.forEach((entry) => {
        if (entry.date >= firstDay && entry.date <= lastDay) {
          if (!logsByEmp[row.emp_id]) logsByEmp[row.emp_id] = {};
          if (!logsByEmp[row.emp_id][entry.date]) logsByEmp[row.emp_id][entry.date] = [];
          logsByEmp[row.emp_id][entry.date].push(Number(entry.progress) || 0);
        }
      });
    });
 
    const workingDates     = getWorkingDatesInRange(firstDay, lastDay);
    const totalWorkingDays = workingDates.length;
 
    const results = employees.map((emp) => {
      const empLogs = logsByEmp[emp.empId] || {};
      let totalProgress = 0;
      let daysWithData  = 0;
 
      workingDates.forEach((iso) => {
        const arr = empLogs[iso];
        const p   = arr
          ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
          : 0;
        totalProgress += p;
        if (p > 0) daysWithData++;
      });
 
      const yearlyPerformance = totalWorkingDays > 0
        ? Math.round(totalProgress / totalWorkingDays)
        : 0;
 
      const kpi = getKpiRating(yearlyPerformance);
 
      return {
        empId:             emp.empId,
        name:              emp.name,
        role:              emp.role,
        yearlyPerformance,
        totalWorkingDays,
        daysWithData,
        monthCount:        daysWithData, // compat
        rating:            kpi.rating,
      };
    });
 
    results.sort((a, b) => b.yearlyPerformance - a.yearlyPerformance);
    results.forEach((r, i) => { r.rank = i + 1; });
 
    res.json(results);
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
app.get("/performance/deadline-adjustments/:empId", async (req, res) => {
  const { empId } = req.params;
  const today = new Date();
  const year  = parseInt(req.query.year  ?? today.getFullYear());
  const month = parseInt(req.query.month ?? today.getMonth());

  try {
    const tasks = await query(`
      SELECT t.id, t.title, t.end_date, t.start_date, tp.overall_progress, tp.daily_progress
      FROM tasks t
      JOIN task_progress tp ON CAST(t.id AS CHAR) = CAST(tp.task_id AS CHAR)
      WHERE tp.emp_id = ?
        AND YEAR(t.end_date)  = ?
        AND MONTH(t.end_date) = ?
    `, [empId, year, month + 1]);

    // Normalize to start-of-day so time doesn't affect comparisons
    const todayNorm = new Date();
    todayNorm.setHours(0, 0, 0, 0);

    const adjustments = tasks.map((task) => {
      const progress    = Number(task.overall_progress) || 0;
      const isCompleted = progress >= 100;

      // Normalize end_date to start-of-day
      let endDate = null;
      if (task.end_date) {
        endDate = new Date(task.end_date);
        endDate.setHours(0, 0, 0, 0);
      }

      // Find completion date from daily_progress JSON
      let completionDate = null;
      try {
        const daily = JSON.parse(task.daily_progress || "[]");
        const done  = daily.find(d => Number(d.progress) === 100);
        if (done) {
          completionDate = new Date(done.date);
          completionDate.setHours(0, 0, 0, 0);
        }
      } catch {}

      let status = 'none', adjustment = 0;

      if (endDate) {
        if (isCompleted && completionDate) {
          // Completed — check if on time or late
          status     = completionDate <= endDate ? 'on_time' : 'late';
          adjustment = status === 'on_time' ? 20 : -10;
        } else if (!isCompleted) {
          // Not completed — penalty ONLY after deadline day has fully passed
          if (todayNorm > endDate) {
            status     = 'late';
            adjustment = -10;
          }
        }
      }
      return {
        taskId:    task.id,
        taskTitle: task.title || `Task #${task.id}`,
        endDate:   task.end_date,
        progress,
        status,
        adjustment,
      };
    });

    res.json(adjustments.filter(a => a.status !== 'none'));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
app.get('/performance/daily/:empId', async (req, res) => {
  const { empId } = req.params;
  const today     = new Date();
  const year      = parseInt(req.query.year  ?? today.getFullYear());
  const month     = parseInt(req.query.month ?? today.getMonth());
 
  const firstDay = new Date(year, month, 1).toISOString().slice(0, 10);
  const lastDay  = new Date(year, month + 1, 0).toISOString().slice(0, 10);
 
  try {
    // Try slot-aware table first
    const logs = await query(
      `SELECT DATE_FORMAT(log_date, '%Y-%m-%d') AS date,
              slot,
              AVG(progress) AS avg_progress
       FROM   daily_task_progress
       WHERE  emp_id = ? AND log_date BETWEEN ? AND ?
       GROUP BY date, slot
       ORDER BY date ASC`,
      [empId, firstDay, lastDay]
    ).catch(() => []);  // graceful fallback if table doesn't exist
 
    // Build date → { morning, afternoon }
    const byDate = {};
    logs.forEach((row) => {
      if (!byDate[row.date]) byDate[row.date] = { morning: null, afternoon: null };
      const slot = (row.slot || '').toLowerCase();
      if (slot === 'morning')   byDate[row.date].morning   = Number(row.avg_progress);
      if (slot === 'afternoon') byDate[row.date].afternoon = Number(row.avg_progress);
    });
 
    // Fallback: if no slot data, use task_progress daily_progress JSON
    if (!logs.length) {
      const rows = await query(
        `SELECT daily_progress FROM task_progress WHERE emp_id = ?`,
        [empId]
      );
      rows.forEach((row) => {
        let daily = [];
        try { daily = JSON.parse(row.daily_progress || '[]'); } catch {}
        daily.forEach((entry) => {
          if (entry.date >= firstDay && entry.date <= lastDay) {
            if (!byDate[entry.date]) byDate[entry.date] = { morning: null, afternoon: null };
            // Store as morning when no slot info
            const existing = byDate[entry.date].morning;
            byDate[entry.date].morning = existing !== null
              ? (existing + (Number(entry.progress) || 0)) / 2
              : (Number(entry.progress) || 0);
          }
        });
      });
    }
 
    // Walk every calendar day in the month
    const DAYS    = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const days    = [];
    const cursor  = new Date(year, month, 1);
 
    while (cursor.getMonth() === month) {
      const iso       = cursor.toISOString().slice(0, 10);
      const working   = isWorkingDay(cursor);
      const sunday    = isSunday(cursor);
      const thirdSat  = isThirdSaturday(cursor);
      const slots     = byDate[iso] || {};
      const morning   = slots.morning   ?? null;
      const afternoon = slots.afternoon ?? null;
 
      // dailyPerformance = (morning + afternoon) / 2, or whichever slot exists
      let dailyPerformance = null;
      if (morning !== null && afternoon !== null) {
        dailyPerformance = Math.round((morning + afternoon) / 2);
      } else if (morning !== null) {
        dailyPerformance = Math.round(morning);
      } else if (afternoon !== null) {
        dailyPerformance = Math.round(afternoon);
      }
 
      days.push({
        date:            iso,
        dayName:         DAYS[cursor.getDay()],
        isWorkingDay:    working,
        isSunday:        sunday,
        isThirdSaturday: thirdSat,
        hasData:         dailyPerformance !== null,
        morningAvg:      morning   !== null ? Math.round(morning)   : null,
        afternoonAvg:    afternoon !== null ? Math.round(afternoon) : null,
        dailyPerformance,
      });
 
      cursor.setDate(cursor.getDate() + 1);
    }
 
    res.json({ empId, year, month, days });
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
app.get("/performance/weekly", async (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ error: "start and end query params are required" });
  }

  try {
    // Pull all task_progress rows with employee name and role
    const rows = await query(`
      SELECT
        tp.emp_id,
        tp.daily_progress,
        u.name,
        u.role
      FROM task_progress tp
      JOIN users u ON u.empId = tp.emp_id
      WHERE u.role IN ('EMPLOYEE', 'TL')
    `);

    const rangeStart = new Date(start);
    const rangeEnd   = new Date(end);
    rangeEnd.setHours(23, 59, 59, 999);

    // Build ISO date strings for every working day in the selected week
    const workingDatesInRange = [];
    const cursor = new Date(rangeStart);
    while (cursor <= rangeEnd) {
      if (isWorkingDay(cursor)) {
        workingDatesInRange.push(cursor.toISOString().split("T")[0]);
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    const totalWorkingDays = workingDatesInRange.length;

    // Aggregate per employee
    const byEmp = {};

    rows.forEach((row) => {
      if (!byEmp[row.emp_id]) {
        byEmp[row.emp_id] = {
          name:          row.name,
          role:          row.role,
          totalProgress: 0,
          daysWithData:  0,
        };
      }

      let daily = [];
      try { daily = JSON.parse(row.daily_progress || "[]"); } catch {}

      // Only count entries whose date falls within the selected week
      daily.forEach((entry) => {
        if (workingDatesInRange.includes(entry.date)) {
          byEmp[row.emp_id].totalProgress += Number(entry.progress) || 0;
          byEmp[row.emp_id].daysWithData  += 1;
        }
      });
    });

    // Build leaderboard
    const leaderboard = Object.entries(byEmp).map(([empId, emp]) => {
      // weeklyPerformance = sum of daily% ÷ total working days in week
      // (days with no entry count as 0, not excluded — honest average)
      const weeklyPerformance = totalWorkingDays > 0
        ? Math.round(emp.totalProgress / totalWorkingDays)
        : 0;

      const { rating } = getKpiRating(weeklyPerformance);

      return {
        empId,
        name:             emp.name,
        role:             emp.role,
        weeklyPerformance,
        progress:         weeklyPerformance,
        workingDays:      totalWorkingDays,
        daysWithData:     emp.daysWithData,
        rating,
        deadline_status:  null,   // extend later when deadline table is ready
      };
    });

    leaderboard.sort((a, b) => b.weeklyPerformance - a.weeklyPerformance);
    leaderboard.forEach((emp, i) => { emp.rank = i + 1; });

    res.json(leaderboard);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
const kpiRating = (score) => {
  const s = Number(score) || 0;
  if (s >= 90) return 'Excellent';
  if (s >= 75) return 'Good';
  if (s >= 60) return 'Average';
  return 'Needs Improvement';
};

app.post('/performance/save/daily', async (req, res) => {
  try {
    const {
      empId, scoreDate,
      morningAvg = null, afternoonAvg = null,
      dailyPerformance = 0,
      hasData = false, isWorkingDay = true,
      deadlineBonus = 0,
    } = req.body;

    if (!empId || !scoreDate) {
      return res.status(400).json({ error: 'empId and scoreDate are required' });
    }

    await query(`
      INSERT INTO performance_daily
        (emp_id, score_date, morning_avg, afternoon_avg,
         daily_performance, has_data, is_working_day, deadline_bonus)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        morning_avg        = VALUES(morning_avg),
        afternoon_avg      = VALUES(afternoon_avg),
        daily_performance  = VALUES(daily_performance),
        has_data           = VALUES(has_data),
        is_working_day     = VALUES(is_working_day),
        deadline_bonus     = VALUES(deadline_bonus),
        updated_at         = CURRENT_TIMESTAMP
    `, [
      empId, scoreDate,
      morningAvg, afternoonAvg,
      dailyPerformance,
      hasData ? 1 : 0,
      isWorkingDay ? 1 : 0,
      deadlineBonus,
    ]);

    return res.json({ success: true, empId, scoreDate, dailyPerformance });
  } catch (err) {
    console.error('Save daily error:', err);
    return res.status(500).json({ error: err.message });
  }
});

app.post('/performance/save/weekly', async (req, res) => {
  try {
    const {
      empId, year, month, weekNum,
      weekStart, weekEnd,
      workingDays = 0, daysWithData = 0,
      weeklyPerformance = 0,
    } = req.body;

    if (!empId || year == null || month == null || weekNum == null) {
      return res.status(400).json({ error: 'empId, year, month, weekNum are required' });
    }

    await query(`
      INSERT INTO performance_weekly
        (emp_id, year, month, week_num, week_start, week_end,
         working_days, days_with_data, weekly_performance)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        week_start         = VALUES(week_start),
        week_end           = VALUES(week_end),
        working_days       = VALUES(working_days),
        days_with_data     = VALUES(days_with_data),
        weekly_performance = VALUES(weekly_performance),
        updated_at         = CURRENT_TIMESTAMP
    `, [
      empId, year, month, weekNum,
      weekStart, weekEnd,
      workingDays, daysWithData,
      weeklyPerformance,
    ]);

    return res.json({ success: true, empId, year, month, weekNum, weeklyPerformance });
  } catch (err) {
    console.error('Save weekly error:', err);
    return res.status(500).json({ error: err.message });
  }
});
app.post('/performance/save/monthly', async (req, res) => {
  try {
    const {
      empId, year, month,
      totalWorkingDays = 0,
      daysWithData = 0,
      weeksWithData = 0,
      lateCount = 0,
      onTimeCount = 0,
      deadlineAdjustment = 0,
      rawMonthlyPerformance = 0,
      monthlyPerformance = 0,
    } = req.body;

    if (!empId || year == null || month == null) {
      return res.status(400).json({ error: 'empId, year, month are required' });
    }

    const rating = kpiRating(monthlyPerformance);

    await query(`
      INSERT INTO performance_monthly
        (emp_id, year, month,
         total_working_days, days_with_data, weeks_with_data,
         late_count, on_time_count, deadline_adjustment,
         raw_monthly_performance, monthly_performance, kpi_rating)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_working_days      = VALUES(total_working_days),
        days_with_data          = VALUES(days_with_data),
        weeks_with_data         = VALUES(weeks_with_data),
        late_count              = VALUES(late_count),
        on_time_count           = VALUES(on_time_count),
        deadline_adjustment     = VALUES(deadline_adjustment),
        raw_monthly_performance = VALUES(raw_monthly_performance),
        monthly_performance     = VALUES(monthly_performance),
        kpi_rating              = VALUES(kpi_rating),
        updated_at              = CURRENT_TIMESTAMP
    `, [
      empId, year, month,
      totalWorkingDays, daysWithData, weeksWithData,
      lateCount, onTimeCount, deadlineAdjustment,
      rawMonthlyPerformance, monthlyPerformance, rating,
    ]);

    return res.json({ success: true, empId, year, month, monthlyPerformance, kpiRating: rating });
  } catch (err) {
    console.error('Save monthly error:', err);
    return res.status(500).json({ error: err.message });
  }
});
// SAVE YEARLY
app.post('/performance/save/yearly', async (req, res) => {
  try {
    const {
      empId, year,
      totalWorkingDays = 0,
      monthsWithData = 0,
      yearlyPerformance = 0,
    } = req.body;

    if (!empId || year == null) {
      return res.status(400).json({ error: 'empId and year are required' });
    }

    const rating = kpiRating(yearlyPerformance);

    await query(`
      INSERT INTO performance_yearly
        (emp_id, year, total_working_days, months_with_data,
         yearly_performance, kpi_rating)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_working_days = VALUES(total_working_days),
        months_with_data   = VALUES(months_with_data),
        yearly_performance = VALUES(yearly_performance),
        kpi_rating         = VALUES(kpi_rating),
        updated_at         = CURRENT_TIMESTAMP
    `, [
      empId, year,
      totalWorkingDays, monthsWithData,
      yearlyPerformance, rating,
    ]);

    return res.json({ success: true, empId, year, yearlyPerformance, kpiRating: rating });
  } catch (err) {
    console.error('Save yearly error:', err);
    return res.status(500).json({ error: err.message });
  }
});
// SAVE DEADLINE ADJUSTMENT
app.post('/performance/save/deadline-adjustment', async (req, res) => {
  try {
    const {
      empId, taskId, taskTitle = null,
      year, month,
      deadlineDate = null, submittedAt = null,
      status = 'none', adjustment = 0,
    } = req.body;

    if (!empId || !taskId || year == null || month == null) {
      return res.status(400).json({ error: 'empId, taskId, year, month are required' });
    }

    await query(`
      INSERT INTO performance_deadline_adjustments
        (emp_id, task_id, task_title, year, month,
         deadline_date, submitted_at, status, adjustment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        task_title    = VALUES(task_title),
        year          = VALUES(year),
        month         = VALUES(month),
        deadline_date = VALUES(deadline_date),
        submitted_at  = VALUES(submitted_at),
        status        = VALUES(status),
        adjustment    = VALUES(adjustment)
    `, [
      empId, taskId, taskTitle, year, month,
      deadlineDate, submittedAt, status, adjustment,
    ]);

    return res.json({ success: true, empId, taskId, status, adjustment });
  } catch (err) {
    console.error('Save deadline adj error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// RECALCULATE FULL MONTH FOR ONE EMPLOYEE
app.post('/performance/save/recalculate-month', async (req, res) => {
  const { empId, year, month } = req.body;

  if (!empId || year == null || month == null) {
    return res.status(400).json({ error: 'empId, year, month are required' });
  }

  try {
    // Step 1: fetch task data for this employee/month
    const taskRows = await query(`
      SELECT
        DATE(t.updated_at) AS score_date,
        t.slot,
        COALESCE(t.overall_progress, t.progress, t.completion, 0) AS progress
      FROM tasks t
      WHERE t.emp_id = ?
        AND YEAR(t.updated_at)  = ?
        AND MONTH(t.updated_at) = ? + 1
      ORDER BY score_date
    `, [empId, year, month]);

    // Step 2: group by date
    const byDate = {};
    taskRows.forEach(r => {
      const d = r.score_date;
      if (!byDate[d]) byDate[d] = [];
      byDate[d].push(r);
    });

    // Step 3: build all days in month
    const daysInMonthCount = new Date(year, month + 1, 0).getDate();
    const allDays = [];
    for (let i = 1; i <= daysInMonthCount; i++) {
      const d   = new Date(year, month, i);
      const iso = d.toISOString().split('T')[0];
      allDays.push({ date: iso, d, working: isWorkingDay(d) });
    }
    const workingDays = allDays.filter(d => d.working);

    // Step 4: fetch deadline adjustments
    const adjRows = await query(`
      SELECT status, task_id, task_title, adjustment
      FROM performance_deadline_adjustments
      WHERE emp_id = ? AND year = ? AND month = ?
    `, [empId, year, month]);

    const totalAdj = adjRows.reduce((s, r) => s + Number(r.adjustment), 0);

    // Step 5: calc + save daily scores
    let totalDailySum = 0;
    let daysWithData  = 0;

    for (const { date, d, working } of allDays) {
      if (!working) {
        await query(`
          INSERT INTO performance_daily
            (emp_id, score_date, morning_avg, afternoon_avg,
             daily_performance, has_data, is_working_day, deadline_bonus)
          VALUES (?, ?, NULL, NULL, 0, 0, 0, 0)
          ON DUPLICATE KEY UPDATE is_working_day = 0, updated_at = CURRENT_TIMESTAMP
        `, [empId, date]);
        continue;
      }

      const tasks     = byDate[date] || [];
      const hasData   = tasks.length > 0;
      const morning   = tasks.filter(t => (t.slot || '').toLowerCase() === 'morning');
      const afternoon = tasks.filter(t => (t.slot || '').toLowerCase() === 'afternoon');

      const avg  = arr => arr.length
        ? arr.reduce((s, t) => s + Number(t.progress), 0) / arr.length
        : null;
      const mAvg = avg(morning);
      const aAvg = avg(afternoon);

      let daily = 0;
      if      (mAvg !== null && aAvg !== null) daily = (mAvg + aAvg) / 2;
      else if (mAvg !== null)                  daily = mAvg;
      else if (aAvg !== null)                  daily = aAvg;
      else if (tasks.length)
        daily = tasks.reduce((s, t) => s + Number(t.progress), 0) / tasks.length;

      daily = Math.round(daily);
      totalDailySum += daily;
      if (hasData) daysWithData++;

      await query(`
        INSERT INTO performance_daily
          (emp_id, score_date, morning_avg, afternoon_avg,
           daily_performance, has_data, is_working_day, deadline_bonus)
        VALUES (?, ?, ?, ?, ?, ?, 1, 0)
        ON DUPLICATE KEY UPDATE
          morning_avg       = VALUES(morning_avg),
          afternoon_avg     = VALUES(afternoon_avg),
          daily_performance = VALUES(daily_performance),
          has_data          = VALUES(has_data),
          updated_at        = CURRENT_TIMESTAMP
      `, [empId, date, mAvg, aAvg, daily, hasData ? 1 : 0]);
    }

    // Step 6: calc + save weekly scores
    const weekMap = {};
    workingDays.forEach(({ date, d }) => {
      const firstDay    = new Date(year, month, 1);
      const firstMonday = new Date(firstDay);
      firstMonday.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));
      const diff   = Math.floor((d - firstMonday) / (7 * 24 * 60 * 60 * 1000));
      const weekNo = diff + 1;
      if (!weekMap[weekNo]) weekMap[weekNo] = [];
      weekMap[weekNo].push(date);
    });

    const weeklyRows = [];
    for (const [wn, dates] of Object.entries(weekMap)) {
      const wNum      = Number(wn);
      dates.sort();
      const weekStart = dates[0];
      const weekEnd   = dates[dates.length - 1];
      const wDays     = dates.length;

      const placeholders = dates.map(() => '?').join(',');
      const dRows = await query(`
        SELECT score_date, daily_performance
        FROM performance_daily
        WHERE emp_id = ? AND score_date IN (${placeholders})
      `, [empId, ...dates]);

      const sumDaily   = dRows.reduce((s, r) => s + Number(r.daily_performance), 0);
      const dWithData  = dRows.filter(r => Number(r.daily_performance) > 0).length;
      const weeklyPerf = wDays > 0 ? Math.round(sumDaily / wDays) : 0;

      weeklyRows.push({ weekNum: wNum, weekStart, weekEnd, workingDays: wDays, daysWithData: dWithData, weeklyPerformance: weeklyPerf });

      await query(`
        INSERT INTO performance_weekly
          (emp_id, year, month, week_num, week_start, week_end,
           working_days, days_with_data, weekly_performance)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          week_start         = VALUES(week_start),
          week_end           = VALUES(week_end),
          working_days       = VALUES(working_days),
          days_with_data     = VALUES(days_with_data),
          weekly_performance = VALUES(weekly_performance),
          updated_at         = CURRENT_TIMESTAMP
      `, [empId, year, month, wNum, weekStart, weekEnd, wDays, dWithData, weeklyPerf]);
    }

    // Step 7: calc + save monthly score
    const totalWorkDays = workingDays.length;
    const rawMonthly    = totalWorkDays > 0 ? Math.round(totalDailySum / totalWorkDays) : 0;
    const monthlyPerf   = Math.min(100, Math.max(0, rawMonthly + totalAdj));
    const weeksWithData = weeklyRows.filter(w => w.weeklyPerformance > 0).length;
    const lateCount     = adjRows.filter(r => r.status === 'late').length;
    const onTimeCount   = adjRows.filter(r => r.status === 'on_time' || r.status === 'early').length;
    const rating        = kpiRating(monthlyPerf);

    await query(`
      INSERT INTO performance_monthly
        (emp_id, year, month,
         total_working_days, days_with_data, weeks_with_data,
         late_count, on_time_count, deadline_adjustment,
         raw_monthly_performance, monthly_performance, kpi_rating)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_working_days      = VALUES(total_working_days),
        days_with_data          = VALUES(days_with_data),
        weeks_with_data         = VALUES(weeks_with_data),
        late_count              = VALUES(late_count),
        on_time_count           = VALUES(on_time_count),
        deadline_adjustment     = VALUES(deadline_adjustment),
        raw_monthly_performance = VALUES(raw_monthly_performance),
        monthly_performance     = VALUES(monthly_performance),
        kpi_rating              = VALUES(kpi_rating),
        updated_at              = CURRENT_TIMESTAMP
    `, [
      empId, year, month,
      totalWorkDays, daysWithData, weeksWithData,
      lateCount, onTimeCount, totalAdj,
      rawMonthly, monthlyPerf, rating,
    ]);

    // Step 8: recalculate yearly
    const monthRows = await query(`
      SELECT month, monthly_performance, total_working_days
      FROM performance_monthly
      WHERE emp_id = ? AND year = ?
      ORDER BY month
    `, [empId, year]);

    const yearlyWorkDays = monthRows.reduce((s, r) => s + Number(r.total_working_days), 0);
    const weightedSum    = monthRows.reduce((s, r) => s + Number(r.monthly_performance) * Number(r.total_working_days), 0);
    const yearlyPerf     = yearlyWorkDays > 0 ? Math.round(weightedSum / yearlyWorkDays) : 0;
    const monthsWithData = monthRows.filter(r => Number(r.monthly_performance) > 0).length;
    const yearlyRating   = kpiRating(yearlyPerf);

    await query(`
      INSERT INTO performance_yearly
        (emp_id, year, total_working_days, months_with_data,
         yearly_performance, kpi_rating)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_working_days = VALUES(total_working_days),
        months_with_data   = VALUES(months_with_data),
        yearly_performance = VALUES(yearly_performance),
        kpi_rating         = VALUES(kpi_rating),
        updated_at         = CURRENT_TIMESTAMP
    `, [empId, year, yearlyWorkDays, monthsWithData, yearlyPerf, yearlyRating]);

    return res.json({
      success: true,
      empId, year, month,
      totalWorkingDays:      totalWorkDays,
      daysWithData,
      weeksWithData,
      rawMonthlyPerformance: rawMonthly,
      deadlineAdjustment:    totalAdj,
      monthlyPerformance:    monthlyPerf,
      kpiRating:             rating,
      yearlyPerformance:     yearlyPerf,
      weeks:                 weeklyRows,
    });

  } catch (err) {
    console.error('Recalculate month error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// READ STORED MONTHLY
app.get('/performance/stored/monthly/:empId', async (req, res) => {
  const { empId }       = req.params;
  const { year, month } = req.query;
  try {
    const monthlyRows = await query(`
      SELECT * FROM performance_monthly
      WHERE emp_id = ? AND year = ? AND month = ?
    `, [empId, year, month]);

    const monthly = monthlyRows[0];
    if (!monthly) return res.json({ monthlyPerformance: 0, weeks: [], totalWorkingDays: 0 });

    const weeks = await query(`
      SELECT week_num, week_start AS start, week_end AS end,
             working_days AS workingDays, days_with_data AS daysWithData,
             weekly_performance AS weeklyPerformance,
             CONCAT('W', week_num) AS label
      FROM performance_weekly
      WHERE emp_id = ? AND year = ? AND month = ?
      ORDER BY week_num
    `, [empId, year, month]);

    const adjRows = await query(`
      SELECT status, task_title AS taskTitle, adjustment
      FROM performance_deadline_adjustments
      WHERE emp_id = ? AND year = ? AND month = ?
    `, [empId, year, month]);

    return res.json({
      monthlyPerformance:  monthly.monthly_performance,
      rawPerformance:      monthly.raw_monthly_performance,
      totalWorkingDays:    monthly.total_working_days,
      daysWithData:        monthly.days_with_data,
      weekCount:           monthly.weeks_with_data,
      kpiRating:           monthly.kpi_rating,
      lateCount:           monthly.late_count,
      onTimeCount:         monthly.on_time_count,
      deadlineAdjustment:  monthly.deadline_adjustment,
      weeks,
      deadlineAdjustments: adjRows,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});


// READ STORED DAILY
app.get('/performance/stored/daily/:empId', async (req, res) => {
  const { empId }       = req.params;
  const { year, month } = req.query;
  try {
    const days = await query(`
      SELECT
        score_date          AS date,
        DAYNAME(score_date) AS dayName,
        morning_avg         AS morningAvg,
        afternoon_avg       AS afternoonAvg,
        daily_performance   AS dailyPerformance,
        has_data            AS hasData,
        is_working_day      AS isWorkingDay,
        DAYOFWEEK(score_date) = 1 AS isSunday
      FROM performance_daily
      WHERE emp_id = ?
        AND YEAR(score_date)  = ?
        AND MONTH(score_date) = ? + 1
      ORDER BY score_date
    `, [empId, year, month]);

    return res.json({ empId, year, month, days });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});


// READ STORED YEARLY
app.get('/performance/stored/yearly/:empId', async (req, res) => {
  const { empId } = req.params;
  const { year }  = req.query;
  try {
    const yearlyRows = await query(`
      SELECT * FROM performance_yearly WHERE emp_id = ? AND year = ?
    `, [empId, year]);

    const yearly = yearlyRows[0];

    const months = await query(`
      SELECT month, monthly_performance AS monthlyPerformance,
             total_working_days AS totalWorkingDays, kpi_rating AS kpiRating
      FROM performance_monthly
      WHERE emp_id = ? AND year = ?
      ORDER BY month
    `, [empId, year]);

    return res.json({
      yearlyPerformance: yearly?.yearly_performance  ?? 0,
      totalWorkingDays:  yearly?.total_working_days  ?? 0,
      monthCount:        yearly?.months_with_data    ?? 0,
      kpiRating:         yearly?.kpi_rating          ?? null,
      months,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});



app.post("/tasks/update-daily", (req, res) => {
  const { empId, taskId, subTaskId, dailyProgress, overallProgress } = req.body;

  const safeOverallProgress = Math.min(100, Math.max(0, Number(overallProgress) || 0));

  // ✅ CHANGED: added workLog + blocker so they persist to DB
  const formattedProgress = (dailyProgress || []).map((item) => ({
    date:     item.date,
    progress: Math.min(100, Math.max(0, Number(item.progress) || 0)),
    workLog:  item.workLog  || "",
    blocker:  item.blocker  || "",
  }));

  const workedDays       = formattedProgress.filter((d) => d.progress > 0).length;
  const totalDays        = formattedProgress.length || 1;
  const consistencyScore = Math.round((workedDays / totalDays) * 100);

  db.query(`SELECT end_date FROM tasks WHERE id = ?`, [taskId], (err, taskResult) => {
    if (err) return res.status(500).json(err);

    let deadlineScore = 100;
    if (taskResult[0]?.end_date && new Date() > new Date(taskResult[0].end_date)) {
      deadlineScore = 50;
    }

    const kpiScore = Math.round(
      safeOverallProgress * 0.5 +
      consistencyScore    * 0.3 +
      deadlineScore       * 0.2
    );

    const status =
      safeOverallProgress >= 100 ? "Completed" :
      safeOverallProgress > 0    ? "In Progress" : "Pending";

    const sql = `
      INSERT INTO task_progress (emp_id, task_id, sub_task_id, daily_progress, overall_progress, kpi_score)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        daily_progress   = VALUES(daily_progress),
        overall_progress = VALUES(overall_progress),
        kpi_score        = VALUES(kpi_score)
    `;

    db.query(
      sql,
      [empId, taskId, subTaskId || null, JSON.stringify(formattedProgress), safeOverallProgress, kpiScore],
      (err2) => {
        if (err2) return res.status(500).json(err2);

        db.query(`UPDATE tasks SET status=? WHERE id=?`, [status, taskId]);

        if (subTaskId) {
          db.query(`UPDATE task_splits SET status=?, progress=? WHERE id=?`, [status, safeOverallProgress, subTaskId]);
        } else {
          db.query(`UPDATE task_splits SET status=?, progress=? WHERE task_id=?`, [status, safeOverallProgress, taskId]);
        }

        res.json({
          success:         true,
          kpi:             kpiScore,
          overallProgress: safeOverallProgress,
          status,
          message:         "Updated successfully 🚀",
        });
      }
    );
  });
});


// ═══════════════════════════════════════════════════════════════
// ADD THESE BELOW your update-daily route (new routes + helper)
// ═══════════════════════════════════════════════════════════════

function buildProgressReport(records, overallProgress, kpiScore) {
  const sorted = [...records]
    .map((r) => ({
      date:     String(r.date || "").split("T")[0],
      progress: Number(r.progress) || 0,
      workLog:  r.workLog || r.work_log || "",
      blocker:  r.blocker || "",
    }))
    .filter((r) => r.date)
    .sort((a, b) => a.date.localeCompare(b.date));

  const logged    = sorted.filter((d) => d.progress > 0);
  const completed = sorted.filter((d) => d.progress === 100);
  const blockers  = sorted
    .filter((d) => d.blocker && d.blocker.trim())
    .map((d) => ({ date: d.date, blocker: d.blocker }));

  const avgDaily =
    logged.length > 0
      ? Math.round(logged.reduce((s, d) => s + d.progress, 0) / logged.length)
      : 0;

  let trend = "steady";
  if (sorted.length >= 4) {
    const half          = Math.floor(sorted.length / 2);
    const firstHalfAvg  = sorted.slice(0, half).reduce((s, d) => s + d.progress, 0) / half;
    const secondHalfAvg = sorted.slice(-half).reduce((s, d) => s + d.progress, 0) / half;
    if (secondHalfAvg > firstHalfAvg + 10)      trend = "improving";
    else if (secondHalfAvg < firstHalfAvg - 10) trend = "declining";
  }

  return {
    overallProgress: Number(overallProgress) || 0,
    kpiScore:        Number(kpiScore)        || 0,
    totalDays:       sorted.length,
    loggedDays:      logged.length,
    completedDays:   completed.length,
    averageDaily:    avgDaily,
    recentLogs:      sorted.slice(-5),
    blockers,
    trend,
    savedAt:         new Date().toISOString(),
  };
}

app.get("/tasks/progress-report/task/:taskId/:empId", (req, res) => {
  const { taskId, empId } = req.params;

  db.query(
    `SELECT daily_progress, overall_progress, kpi_score
     FROM task_progress
     WHERE task_id = ? AND emp_id = ?
     LIMIT 1`,
    [taskId, empId],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, err });
      if (!result || result.length === 0)
        return res.json({ success: true, report: null });

      const row = result[0];
      let records = [];
      try {
        records = typeof row.daily_progress === "string"
          ? JSON.parse(row.daily_progress)
          : (row.daily_progress || []);
      } catch { records = []; }

      return res.json({
        success: true,
        report:  buildProgressReport(records, row.overall_progress, row.kpi_score),
      });
    }
  );
});

app.get("/tasks/progress-report/subtask/:subTaskId/:empId", (req, res) => {
  const { subTaskId, empId } = req.params;

  db.query(
    `SELECT daily_progress, overall_progress, kpi_score
     FROM task_progress
     WHERE sub_task_id = ? AND emp_id = ?
     LIMIT 1`,
    [subTaskId, empId],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, err });
      if (!result || result.length === 0)
        return res.json({ success: true, report: null });

      const row = result[0];
      let records = [];
      try {
        records = typeof row.daily_progress === "string"
          ? JSON.parse(row.daily_progress)
          : (row.daily_progress || []);
      } catch { records = []; }

      return res.json({
        success: true,
        report:  buildProgressReport(records, row.overall_progress, row.kpi_score),
      });
    }
  );
});

app.delete("/tasks/subtask/:id", (req, res) => {
  db.query("DELETE FROM task_splits WHERE id = ?", [req.params.id], (err, result) => {
    if (err) {
      console.error("Delete error:", err);
      return res.status(500).json({ error: "Failed to delete subtask" });
    }
    res.json({ success: true });
  });
});




app.listen(5000, () => {
  console.log("Server running on port 5000");
});
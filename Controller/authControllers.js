const db = require("../Config/db");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

// ── HELPER: Generate random 8-char password ───────────────
const generatePassword = () => Math.random().toString(36).slice(-8);

// ── HELPER: Send credentials via email ───────────────────
// ── HELPER: Send credentials via email ───────────────────
const sendCredentials = async (
  toEmail,
  name,
  empId,
  password,
  role
) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"TaskFlow HR" <${process.env.MAIL_USER}>`,
    to: toEmail,
    subject: "Welcome to TaskFlow 🚀",

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 10px !important; }
      .content { padding: 20px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: Arial, sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 20px 0;">
    <tr>
      <td align="center">
        <table border="0" cellpadding="0" cellspacing="0" width="600" class="container" style="background-color: #ffffff; border-radius: 18px; overflow: hidden; border: 1px solid #e2e8f0;">
          
          <tr>
            <td align="center" style="background: linear-gradient(135deg,#4f46e5,#7c3aed); padding: 40px 20px; color: #ffffff;">
              <h1 style="margin: 0; font-size: 28px;">Welcome to TaskFlow 🚀</h1>
              <p style="margin: 10px 0 0; opacity: 0.9; font-size: 14px;">Smart Task Management Platform</p>
            </td>
          </tr>

          <tr>
            <td class="content" style="padding: 40px;">
              <h2 style="margin-top: 0; color: #0f172a;">Hi ${name},</h2>
              <p style="color: #475569; line-height: 1.6; font-size: 15px;">
                Your account has been successfully created in <strong>TaskFlow</strong>. Below are your login credentials.
              </p>

              <table width="100%" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin: 25px 0;" cellpadding="15">
                <tr><td width="30%" style="color: #64748b; font-weight: 600;">Employee ID</td><td style="font-weight: bold;">${empId}</td></tr>
                <tr><td style="color: #64748b; font-weight: 600;">Role</td><td style="font-weight: bold;">${role}</td></tr>
                <tr><td style="color: #64748b; font-weight: 600;">Email</td><td>${toEmail}</td></tr>
                <tr>
                  <td style="color: #64748b; font-weight: 600;">Password</td>
                  <td>
                    <span style="background: #eef2ff; color: #4338ca; padding: 6px 12px; border-radius: 6px; font-weight: bold; font-family: monospace;">${password}</span>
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
  });
};

// ── HELPER: Generate next empId for a given role ──────────
const generateEmpId = (role, callback) => {
  const prefixMap = {
    HR: "HR",
    TL: "TL",
    EMPLOYEE: "EMP",
  };

  const prefix = prefixMap[role];
  if (!prefix) return callback(new Error("Invalid role"), null);

  db.query(
    `SELECT empId FROM users WHERE empId LIKE ? ORDER BY empId DESC LIMIT 1`,
    [`${prefix}%`],
    (err, results) => {
      if (err) return callback(err, null);

      let nextNum = 1;
      if (results.length > 0) {
        const lastId = results[0].empId;
        const lastNum = parseInt(lastId.replace(prefix, ""), 10);
        if (!isNaN(lastNum)) nextNum = lastNum + 1;
      }

      const newId = `${prefix}${String(nextNum).padStart(3, "0")}`;
      callback(null, newId);
    }
  );
};

// ── REGISTER ──────────────────────────────────────────────
// ── REGISTER ──────────────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, designation, role } = req.body;

  // ✅ VALIDATION
  if (!name || !email || !role) {
    return res.status(400).json({
      message: "All fields required",
    });
  }

  // ✅ EMAIL FORMAT VALIDATION
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      message: "Invalid email format ❌",
    });
  }

  try {
    // ✅ CHECK EMAIL ALREADY EXISTS
    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (checkErr, checkResult) => {
        if (checkErr) {
          console.error("Email check error:", checkErr);

          return res.status(500).json({
            message: "Database error",
          });
        }

        // ✅ EMAIL EXISTS
        if (checkResult.length > 0) {
          return res.status(400).json({
            message: "Email already exists ❌",
          });
        }

        // ✅ GENERATE PASSWORD
        const tempPassword = generatePassword();

        // ✅ GENERATE EMPLOYEE ID
        generateEmpId(role, async (err, empId) => {
          if (err) {
            return res.status(500).json({
              message: "ID generation failed",
            });
          }

          // ✅ INSERT USER
          db.query(
            `
            INSERT INTO users 
            (empId, name, email, password, designation, role) 
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
              empId,
              name,
              email,
              tempPassword,
              designation || null,
              role,
            ],

            async (insertErr) => {
              if (insertErr) {
                console.error("Register error:", insertErr);

                return res.status(500).json({
                  message: "Register error",
                });
              }

              // ✅ SEND EMAIL
              try {
                await sendCredentials(
                  email,
                  name,
                  empId,
                  tempPassword,
                  role
                );

                res.status(201).json({
                  message:
                    "User registered successfully & mail sent ✅",
                  empId,
                });

              } catch (mailErr) {
                console.error("Mail Error:", mailErr);

                res.status(201).json({
                  message:
                    "User created but email sending failed ⚠️",
                  empId,
                  password: tempPassword,
                });
              }
            }
          );
        });
      }
    );

  } catch (error) {
    console.error("Server Error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ── LOGIN ─────────────────────────────────────────────────
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and Password required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email.trim()],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Server error" });
      if (results.length === 0) return res.status(401).json({ message: "Invalid email" });

      const user = results[0];

      if (password.trim() !== user.password.trim()) {
        return res.status(401).json({ message: "Invalid password" });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || "SECRET_KEY",
        { expiresIn: "1d" }
      );

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          empId: user.empId,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }
  );
};

// ── UPDATE ROLE (EMP ↔ TL) ───────────────────────────────
exports.updateRole = (req, res) => {
  const { userId, newRole } = req.body;

  if (!userId || !newRole) {
    return res.status(400).json({ message: "userId and newRole required" });
  }

  generateEmpId(newRole, (err, newEmpId) => {
    if (err) return res.status(500).json({ message: "ID generation failed" });

    db.query(
      "UPDATE users SET role = ?, empId = ? WHERE id = ?",
      [newRole, newEmpId, userId],
      (err, result) => {
        if (err) return res.status(500).json({ message: "Update failed" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

        res.json({
          message: "Role updated successfully",
          newEmpId,
          newRole,
        });
      }
    );
  });
};
// const mysql = require("mysql2");

// const db = mysql.createConnection({
//   host: "localhost",
//   user: "root",
//   password: "",
//   database: "testing",
// });

// db.connect((err) => {
//   if (err) {
//     console.error("Connection failed:", err);
//     process.exit(1);
//   }

//   db.query("DESCRIBE task_extensions", (err, cols) => {
//     console.log("task_extensions schema:", cols);
//     db.end();
//   });
// });


const monthlyResults = [
  {
    month: "Jan",
    totalProgress: 200,
    workingDays: 25,
  },
  {
    month: "Feb",
    totalProgress: 300,
    workingDays: 26,
  },
];

const calcYearlyPerformance = (monthlyResults = []) => {
  let totalProgress = 0;
  let totalWorkingDays = 0;

  monthlyResults.forEach((month) => {
    totalProgress += month.totalProgress || 0;
    totalWorkingDays += month.workingDays || 0;
  });

  if (totalWorkingDays === 0) {
    return {
      yearlyPerformance: 0,
      totalWorkingDays: 0,
    };
  }

  const yearlyPerformance = Math.round(
    totalProgress / totalWorkingDays
  );

  return {
    yearlyPerformance,
    totalWorkingDays,
  };
};

const result = calcYearlyPerformance(monthlyResults);

console.log(result);
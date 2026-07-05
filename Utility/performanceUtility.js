// ============================================================
// Utility/performanceUtility.js
//
// ENTERPRISE KPI CALCULATION ENGINE
//
// BUSINESS RULES
// ------------------------------------------------------------
// ✅ Exclude all Sundays
// ✅ Exclude ONLY the 3rd Saturday
// ✅ Missing working days = 0
// ✅ All calculations depend ONLY on DAILY values
// ✅ Weighted monthly/yearly averages
// ✅ India timezone-safe
// ✅ Decimal precision support
// ✅ Enterprise KPI-safe calculations
// ============================================================


// ─────────────────────────────────────────────────────────────
// SAFE DATE FORMATTER
// ─────────────────────────────────────────────────────────────

const formatDate = (date) => {

  const d = new Date(date);

  const year  = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day   = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};


// ─────────────────────────────────────────────────────────────
// WORKING DAY HELPERS
// ─────────────────────────────────────────────────────────────

const isSunday = (date) => {
  return new Date(date).getDay() === 0;
};


const isThirdSaturday = (date) => {

  const d = new Date(date);

  if (d.getDay() !== 6) return false;

  let saturdayCount = 0;

  for (let i = 1; i <= d.getDate(); i++) {

    const tempDate = new Date(
      d.getFullYear(),
      d.getMonth(),
      i
    );

    if (tempDate.getDay() === 6) {
      saturdayCount++;
    }
  }

  return saturdayCount === 3;
};


const isWorkingDay = (date) => {
  return !isSunday(date) && !isThirdSaturday(date);
};


// ─────────────────────────────────────────────────────────────
// CALCULATE WORKING DAYS
// ─────────────────────────────────────────────────────────────

const calculateWorkingDays = (startDate, endDate) => {

  const start = new Date(startDate);
  const end   = new Date(endDate);

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  let count = 0;

  const current = new Date(start);

  while (current <= end) {

    if (isWorkingDay(current)) {
      count++;
    }

    current.setDate(current.getDate() + 1);
  }

  return count;
};


// Backward compatibility alias
const countWorkingDays = calculateWorkingDays;


// ─────────────────────────────────────────────────────────────
// GET WORKING DATES IN RANGE
// ─────────────────────────────────────────────────────────────

const getWorkingDatesInRange = (startDate, endDate) => {

  const start = new Date(startDate);
  const end   = new Date(endDate);

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const dates = [];

  const current = new Date(start);

  while (current <= end) {

    if (isWorkingDay(current)) {
      dates.push(formatDate(current));
    }

    current.setDate(current.getDate() + 1);
  }

  return dates;
};


// ─────────────────────────────────────────────────────────────
// KPI RATING ENGINE
// ─────────────────────────────────────────────────────────────

const getKpiRating = (score) => {

  const s = Number(score) || 0;

  if (s >= 90) {
    return {
      rating: "Excellent",
      emoji: "🏆",
      color: "green"
    };
  }

  if (s >= 75) {
    return {
      rating: "Good",
      emoji: "👍",
      color: "blue"
    };
  }

  if (s >= 60) {
    return {
      rating: "Average",
      emoji: "📊",
      color: "orange"
    };
  }

  return {
    rating: "Needs Improvement",
    emoji: "⚠️",
    color: "red"
  };
};


// ─────────────────────────────────────────────────────────────
// SAFE PROGRESS NORMALIZER
// Ensures progress stays between 0 and 100
// ─────────────────────────────────────────────────────────────

const normalizeProgress = (value) => {

  const num = Number(value);

  if (isNaN(num)) return 0;

  return Math.min(
    100,
    Math.max(0, num)
  );
};


// ─────────────────────────────────────────────────────────────
// STEP 1 — DAILY PERFORMANCE
//
// Formula:
// Daily% = Σ(task progress) / total tasks
//
// Example:
// (100 + 80 + 60 + 40) / 4 = 70
// ─────────────────────────────────────────────────────────────

const calcDailyProgress = (tasks = []) => {

  // Pre-calculated number support
  if (typeof tasks === "number") {

    return Number(
      normalizeProgress(tasks).toFixed(2)
    );
  }

  if (!Array.isArray(tasks) || tasks.length === 0) {
    return 0;
  }

  const totalTasks = tasks.length;

  // Progress-based calculation
  if (
    tasks[0] &&
    typeof tasks[0].progress !== "undefined"
  ) {

    const totalProgress = tasks.reduce(
      (sum, task) => {

        const safeProgress =
          normalizeProgress(task.progress);

        return sum + safeProgress;
      },
      0
    );

    return Number(
      (totalProgress / totalTasks).toFixed(2)
    );
  }

  // Legacy completed-task calculation
  const completedTasks = tasks.filter(
    (task) => {

      return (
        (task.status || "")
          .toLowerCase()
          .trim() === "completed"
      );
    }
  ).length;

  return Number(
    (
      (completedTasks / totalTasks) * 100
    ).toFixed(2)
  );
};


// ─────────────────────────────────────────────────────────────
// STEP 2 — WEEKLY PERFORMANCE
//
// Formula:
// Weekly% = Σ(daily%) / working days
//
// Missing working days = 0
// Non-working days ignored
// ─────────────────────────────────────────────────────────────

const calcWeeklyPerformance = (
  dailyData = [],
  weekStart,
  weekEnd
) => {

  const workingDates = getWorkingDatesInRange(
    weekStart,
    weekEnd
  );

  const workingDays = workingDates.length;

  if (workingDays === 0) {

    return {
      weeklyPerformance: 0,
      workingDays: 0,
      daysWithData: 0,
      totalProgress: 0
    };
  }

  const progressMap = {};

  dailyData.forEach((entry) => {

    const date = formatDate(entry.date);

    progressMap[date] =
      normalizeProgress(entry.dailyProgress);
  });

  let totalProgress = 0;
  let daysWithData  = 0;

  workingDates.forEach((date) => {

    const progress = progressMap[date] ?? 0;

    totalProgress += progress;

    if (progress > 0) {
      daysWithData++;
    }
  });

  return {

    weeklyPerformance: Number(
      (totalProgress / workingDays).toFixed(2)
    ),

    workingDays,

    daysWithData,

    totalProgress: Number(
      totalProgress.toFixed(2)
    )
  };
};


// ─────────────────────────────────────────────────────────────
// STEP 3 — MONTHLY PERFORMANCE
//
// Formula:
// Monthly% = Σ(all daily%) / total working days
//
// Uses ONLY daily values
// NEVER directly averages weekly percentages
// ─────────────────────────────────────────────────────────────

const calcMonthlyPerformance = (
  input,
  year,
  month
) => {

  // ─────────────────────────
  // DAILY MAP MODE (Preferred)
  // ─────────────────────────

  if (
    input &&
    !Array.isArray(input) &&
    input.dailyProgressMap !== undefined
  ) {

    const { dailyProgressMap } = input;

    const firstDay = new Date(year, month, 1);
    const lastDay  = new Date(year, month + 1, 0);

    const workingDates = getWorkingDatesInRange(
      firstDay,
      lastDay
    );

    const totalWorkingDays =
      workingDates.length;

    if (totalWorkingDays === 0) {

      return {
        monthlyPerformance: 0,
        totalWorkingDays: 0,
        totalProgress: 0
      };
    }

    let totalProgress = 0;

    workingDates.forEach((date) => {

      totalProgress += normalizeProgress(
        dailyProgressMap[date] || 0
      );
    });

    return {

      monthlyPerformance: Number(
        (
          totalProgress / totalWorkingDays
        ).toFixed(2)
      ),

      totalWorkingDays,

      totalProgress: Number(
        totalProgress.toFixed(2)
      )
    };
  }


  // ─────────────────────────
  // WEEKLY WEIGHTED MODE
  // ─────────────────────────

  if (Array.isArray(input)) {

    const totalWorkingDays = input.reduce(
      (sum, week) => {

        return (
          sum +
          (week.workingDays || 0)
        );
      },
      0
    );

    if (totalWorkingDays === 0) {

      return {
        monthlyPerformance: 0,
        totalWorkingDays: 0,
        totalProgress: 0
      };
    }

    // Weighted normalization
    const totalProgress = input.reduce(
      (sum, week) => {

        return (
          sum +
          (
            normalizeProgress(
              week.weeklyPerformance || 0
            ) *
            (week.workingDays || 0)
          )
        );
      },
      0
    );

    return {

      monthlyPerformance: Number(
        (
          totalProgress / totalWorkingDays
        ).toFixed(2)
      ),

      totalWorkingDays,

      totalProgress: Number(
        totalProgress.toFixed(2)
      )
    };
  }

  return {
    monthlyPerformance: 0,
    totalWorkingDays: 0,
    totalProgress: 0
  };
};


// ─────────────────────────────────────────────────────────────
// STEP 4 — YEARLY PERFORMANCE
//
// Formula:
// Yearly% = Σ(all daily%) / total working days
//
// Uses ONLY daily values
// NEVER directly averages monthly percentages
// ─────────────────────────────────────────────────────────────

const calcYearlyPerformance = (
  input,
  year
) => {

  // ─────────────────────────
  // DAILY MAP MODE
  // ─────────────────────────

  if (
    input &&
    !Array.isArray(input) &&
    input.dailyProgressMap !== undefined
  ) {

    const { dailyProgressMap } = input;

    const firstDay = new Date(year, 0, 1);
    const lastDay  = new Date(year, 11, 31);

    const workingDates = getWorkingDatesInRange(
      firstDay,
      lastDay
    );

    const totalWorkingDays =
      workingDates.length;

    if (totalWorkingDays === 0) {

      return {
        yearlyPerformance: 0,
        totalWorkingDays: 0,
        totalProgress: 0
      };
    }

    let totalProgress = 0;

    workingDates.forEach((date) => {

      totalProgress += normalizeProgress(
        dailyProgressMap[date] || 0
      );
    });

    return {

      yearlyPerformance: Number(
        (
          totalProgress / totalWorkingDays
        ).toFixed(2)
      ),

      totalWorkingDays,

      totalProgress: Number(
        totalProgress.toFixed(2)
      )
    };
  }


  // ─────────────────────────
  // MONTHLY WEIGHTED MODE
  // ─────────────────────────

  if (Array.isArray(input)) {

    const totalWorkingDays = input.reduce(
      (sum, month) => {

        return (
          sum +
          (month.totalWorkingDays || 0)
        );
      },
      0
    );

    if (totalWorkingDays === 0) {

      return {
        yearlyPerformance: 0,
        totalWorkingDays: 0,
        totalProgress: 0
      };
    }

    // Weighted normalization
    const totalProgress = input.reduce(
      (sum, month) => {

        return (
          sum +
          (
            normalizeProgress(
              month.monthlyPerformance || 0
            ) *
            (month.totalWorkingDays || 0)
          )
        );
      },
      0
    );

    return {

      yearlyPerformance: Number(
        (
          totalProgress / totalWorkingDays
        ).toFixed(2)
      ),

      totalWorkingDays,

      totalProgress: Number(
        totalProgress.toFixed(2)
      )
    };
  }

  return {
    yearlyPerformance: 0,
    totalWorkingDays: 0,
    totalProgress: 0
  };
};


// Count how many Mon–Sun blocks touch the given month
function getTotalWeeksInMonth(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  
  // Find first Monday on or before firstDay
  const startMonday = new Date(firstDay);
  const dayOfWeek = firstDay.getDay(); // 0=Sun
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  startMonday.setDate(firstDay.getDate() + daysToMonday);
  
  let weekCount = 0;
  let current = new Date(startMonday);
  while (current <= lastDay) {
    weekCount++;
    current.setDate(current.getDate() + 7);
  }
  return weekCount; // typically 4 or 5, rarely 6
}

// ─────────────────────────────────────────────────────────────
// GET MONTH WEEKS
// ISO-style Monday → Sunday weeks
// ─────────────────────────────────────────────────────────────

const getMonthWeeks = (year, month) => {

  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);

  const weeks = [];

  let weekNumber = 1;

  let currentWeekStart = new Date(firstDay);

  const day = currentWeekStart.getDay();

  // Align to Monday
  if (day !== 1) {

    currentWeekStart.setDate(
      currentWeekStart.getDate() +
      (day === 0 ? -6 : 1 - day)
    );
  }

  while (currentWeekStart <= lastDay) {

    const weekEnd = new Date(currentWeekStart);

    weekEnd.setDate(
      currentWeekStart.getDate() + 6
    );

    // Clamp to month range
    const clampedStart =
      currentWeekStart < firstDay
        ? new Date(firstDay)
        : new Date(currentWeekStart);

    const clampedEnd =
      weekEnd > lastDay
        ? new Date(lastDay)
        : new Date(weekEnd);

    weeks.push({

      weekNum: weekNumber,

      label: `Week ${weekNumber}`,

      start: formatDate(clampedStart),

      end: formatDate(clampedEnd),

      workingDays: calculateWorkingDays(
        clampedStart,
        clampedEnd
      )
    });

    currentWeekStart = new Date(weekEnd);

    currentWeekStart.setDate(
      currentWeekStart.getDate() + 1
    );

    weekNumber++;
  }

  return weeks;
};


// ─────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────

module.exports = {

  formatDate,

  isSunday,
  isThirdSaturday,
  isWorkingDay,

  calculateWorkingDays,
  countWorkingDays,

  getWorkingDatesInRange,

  normalizeProgress,

  getKpiRating,

  calcDailyProgress,

  calcWeeklyPerformance,

  calcMonthlyPerformance,

  calcYearlyPerformance,

  getMonthWeeks,
  getTotalWeeksInMonth
};
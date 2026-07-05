// ============================================================
// performanceCalculation.js
//
// PRODUCTION KPI CALCULATION ENGINE
//
// Covers:
//   - Daily performance (merged direct + split tasks, deduped)
//   - Weekly / Monthly / Yearly aggregation
//   - All divisors use WORKING DAYS (not calendar days)
//   - India timezone-safe ISO date handling
// ============================================================

"use strict";

const {
  formatDate,
  isWorkingDay,
  isSunday,
  isThirdSaturday,
  getWorkingDatesInRange,
  normalizeProgress,
  getKpiRating,
  calcWeeklyPerformance,
  calcMonthlyPerformance,
  calcYearlyPerformance,
} = require("./performanceUtility");



// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

/** Returns "YYYY-MM-DD" for a Date object without timezone drift */
const toISO = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return formatDate(d);
};

/** True when the ISO string is strictly after today */
const isFuture = (isoDate) => {
  const today = toISO(new Date());
  return isoDate > today;
};


// ─────────────────────────────────────────────────────────────
// STEP 1 — FETCH & MERGE TASKS FOR ONE EMPLOYEE ON ONE DATE
//
// Sources:
//   A) tasks table  — direct assignments (assignee JSON or assigned_to)
//   B) task_splits  — TL-split sub-tasks
//
// Both filtered to: start_date <= targetDate <= end_date
// ─────────────────────────────────────────────────────────────

/**
 * @param {string} empId
 * @param {string} targetDate  "YYYY-MM-DD"
 * @returns {Array}  merged, deduplicated task list
 */
const fetchMergedTasksForDate = async (empId, targetDate) => {

  // ── A. Direct tasks ──────────────────────────────────────
  const directRows = await query(
    `SELECT
       t.id,
       t.title,
       t.start_date,
       t.end_date,
       t.priority,
       COALESCE(tp.overall_progress, 0) AS progress
     FROM tasks t
     LEFT JOIN task_progress tp
       ON tp.task_id = t.id
      AND tp.emp_id  = ?
     WHERE (
       t.assigned_to = ?
       OR JSON_CONTAINS(t.assignee, JSON_QUOTE(?))
     )
       AND DATE(t.start_date) <= ?
       AND DATE(t.end_date)   >= ?`,
    [empId, empId, empId, targetDate, targetDate]
  );

  // ── B. Split tasks ───────────────────────────────────────
  const splitRows = await query(
    `SELECT
       ts.id,
       ts.parent_task_id  AS parentTaskId,
       ts.title,
       ts.start_date,
       ts.end_date,
       ts.priority,
       COALESCE(ts.progress, 0) AS progress,
       'split'             AS source
     FROM task_splits ts
     WHERE ts.employee_id = ?
       AND DATE(ts.start_date) <= ?
       AND DATE(ts.end_date)   >= ?`,
    [empId, targetDate, targetDate]
  );

  // ── C. Merge & deduplicate ───────────────────────────────
  return deduplicateTasks(
    directRows.map(r => ({ ...r, source: "direct" })),
    splitRows
  );
};


// ─────────────────────────────────────────────────────────────
// STEP 2 — DUPLICATE REMOVAL
//
// Rule: if a split task references a parent task that already
//       exists in directTasks, skip the parent (the split is
//       more granular). Track by composite key = source+id.
// ─────────────────────────────────────────────────────────────

const deduplicateTasks = (directTasks, splitTasks) => {

  // IDs of parent tasks that have been split
  const splitParentIds = new Set(
    splitTasks
      .filter(t => t.parentTaskId != null)
      .map(t => String(t.parentTaskId))
  );

  // Keep direct tasks only if they are NOT superseded by a split
  const filteredDirect = directTasks.filter(
    t => !splitParentIds.has(String(t.id))
  );

  // Deduplicate within each list by id
  const seen = new Set();
  const merged = [];

  for (const task of [...filteredDirect, ...splitTasks]) {
    const key = `${task.source || "direct"}_${task.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(task);
    }
  }

  return merged;
};


// ─────────────────────────────────────────────────────────────
// STEP 3 — DAILY METRICS
//
// Returns counts + daily performance % for one set of tasks.
// ─────────────────────────────────────────────────────────────

/**
 * @param {Array}  tasks       merged task list for one day
 * @param {string} targetDate  "YYYY-MM-DD" (needed for overdue check)
 * @returns {Object}
 */
const calcDailyMetrics = (tasks, targetDate) => {

  const totalTasks = tasks.length;

  if (totalTasks === 0) {
    return {
      totalTasks:        0,
      completedTasks:    0,
      pendingTasks:      0,
      overdueTasks:      0,
      dailyPerformance:  0,
    };
  }

  let completedTasks = 0;
  let pendingTasks   = 0;
  let overdueTasks   = 0;
  let progressSum    = 0;

  for (const task of tasks) {
    const progress  = normalizeProgress(task.progress);
    const endDate   = task.end_date ? toISO(new Date(task.end_date)) : null;

    progressSum += progress;

    if (progress >= 100) {
      completedTasks++;
    } else {
      pendingTasks++;
      if (endDate && endDate < targetDate) {
        overdueTasks++;
      }
    }
  }

  // Daily Performance = Σ(progress) / totalTasks
  const dailyPerformance = Number(
    (progressSum / totalTasks).toFixed(2)
  );

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    dailyPerformance,
  };
};


// ─────────────────────────────────────────────────────────────
// STEP 4 — BUILD DAILY PROGRESS MAP FOR A DATE RANGE
//
// Walks every working day in [startISO, endISO], fetches tasks,
// and returns a map of { "YYYY-MM-DD": dailyPerformance% }.
//
// Non-working days are excluded entirely.
// Future working days get 0 (not null) so averages are honest.
// ─────────────────────────────────────────────────────────────

/**
 * @param {string} empId
 * @param {string} startISO
 * @param {string} endISO
 * @returns {{ dailyProgressMap: Object, workingDates: string[] }}
 */
const buildDailyProgressMap = async (empId, startISO, endISO) => {

  const workingDates = getWorkingDatesInRange(startISO, endISO);
  const dailyProgressMap = {};

  // Fetch tasks for the entire range in two bulk queries,
  // then filter per-day in JS (avoids N round-trips)
  const [directRows, splitRows] = await Promise.all([

    query(
      `SELECT
         t.id,
         t.title,
         DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
         DATE_FORMAT(t.end_date,   '%Y-%m-%d') AS end_date,
         t.priority,
         COALESCE(tp.overall_progress, 0)      AS progress,
         'direct'                               AS source
       FROM tasks t
       LEFT JOIN task_progress tp
         ON tp.task_id = t.id
        AND tp.emp_id  = ?
       WHERE (
         t.assigned_to = ?
         OR JSON_CONTAINS(t.assignee, JSON_QUOTE(?))
       )
         AND DATE(t.end_date)   >= ?
         AND DATE(t.start_date) <= ?`,
      [empId, empId, empId, startISO, endISO]
    ),

    query(
      `SELECT
         ts.id,
         ts.parent_task_id                       AS parentTaskId,
         ts.title,
         DATE_FORMAT(ts.start_date, '%Y-%m-%d')  AS start_date,
         DATE_FORMAT(ts.end_date,   '%Y-%m-%d')  AS end_date,
         ts.priority,
         COALESCE(ts.progress, 0)                AS progress,
         'split'                                  AS source
       FROM task_splits ts
       WHERE ts.employee_id = ?
         AND DATE(ts.end_date)   >= ?
         AND DATE(ts.start_date) <= ?`,
      [empId, startISO, endISO]
    ),
  ]);

  // Split parent IDs (to suppress parent in direct list)
  const splitParentIds = new Set(
    splitRows
      .filter(t => t.parentTaskId != null)
      .map(t => String(t.parentTaskId))
  );

  for (const date of workingDates) {

    // Tasks active on this specific date
    const dayDirect = directRows.filter(
      t =>
        !splitParentIds.has(String(t.id)) &&
        t.start_date <= date &&
        t.end_date   >= date
    );

    const daySplit = splitRows.filter(
      t => t.start_date <= date && t.end_date >= date
    );

    const dayTasks = deduplicateTasks(dayDirect, daySplit);

    const { dailyPerformance } = calcDailyMetrics(dayTasks, date);

    dailyProgressMap[date] = dailyPerformance;
  }

  return { dailyProgressMap, workingDates };
};


// ─────────────────────────────────────────────────────────────
// HIGH-LEVEL KPI CALCULATORS
// ─────────────────────────────────────────────────────────────

/**
 * Daily KPI — one employee, one date
 */
const getDailyKpi = async (empId, targetDate) => {

  const tasks   = await fetchMergedTasksForDate(empId, targetDate);
  const metrics = calcDailyMetrics(tasks, targetDate);
  const kpi     = getKpiRating(metrics.dailyPerformance);

  return {
    empId,
    date: targetDate,
    ...metrics,
    rating: kpi.rating,
    ratingEmoji: kpi.emoji,
    ratingColor: kpi.color,
    tasks,
  };
};


/**
 * Weekly KPI — one employee, week containing targetDate
 * Week = Monday–Sunday (ISO week)
 */
const getWeeklyKpi = async (empId, targetDate) => {

  const ref = new Date(targetDate);
  ref.setHours(0, 0, 0, 0);
  const dow = ref.getDay(); // 0=Sun
  const daysBack = dow === 0 ? 6 : dow - 1;

  const weekStart = new Date(ref);
  weekStart.setDate(ref.getDate() - daysBack);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const startISO = toISO(weekStart);
  const endISO   = toISO(weekEnd);

  const { dailyProgressMap, workingDates } =
    await buildDailyProgressMap(empId, startISO, endISO);

  const dailyData = workingDates.map(date => ({
    date,
    dailyProgress: dailyProgressMap[date] ?? 0,
  }));

  const result  = calcWeeklyPerformance(dailyData, startISO, endISO);
  const kpi     = getKpiRating(result.weeklyPerformance);

  return {
    empId,
    weekRange: { start: startISO, end: endISO },
    ...result,
    dailyBreakdown: dailyData,
    rating: kpi.rating,
    ratingEmoji: kpi.emoji,
    ratingColor: kpi.color,
  };
};


/**
 * Monthly KPI — one employee, given year + month (0-indexed)
 */
const getMonthlyKpi = async (empId, year, month) => {

  const startISO = toISO(new Date(year, month, 1));
  const endISO   = toISO(new Date(year, month + 1, 0));

  const { dailyProgressMap, workingDates } =
    await buildDailyProgressMap(empId, startISO, endISO);

  const result = calcMonthlyPerformance(
    { dailyProgressMap },
    year,
    month
  );

  const kpi = getKpiRating(result.monthlyPerformance);

  return {
    empId,
    year,
    month,
    monthRange: { start: startISO, end: endISO },
    ...result,
    dailyBreakdown: workingDates.map(date => ({
      date,
      dailyProgress: dailyProgressMap[date] ?? 0,
    })),
    rating: kpi.rating,
    ratingEmoji: kpi.emoji,
    ratingColor: kpi.color,
  };
};


/**
 * Yearly KPI — one employee, given year
 */
const getYearlyKpi = async (empId, year) => {

  const startISO = `${year}-01-01`;
  const endISO   = `${year}-12-31`;

  const { dailyProgressMap, workingDates } =
    await buildDailyProgressMap(empId, startISO, endISO);

  const result = calcYearlyPerformance({ dailyProgressMap }, year);
  const kpi    = getKpiRating(result.yearlyPerformance);

  // Monthly breakdown (for charts)
  const MONTH_NAMES = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];

  const months = Array.from({ length: 12 }, (_, mi) => {
    const mStart = toISO(new Date(year, mi, 1));
    const mEnd   = toISO(new Date(year, mi + 1, 0));
    const mDates = workingDates.filter(d => d >= mStart && d <= mEnd);

    let mSum  = 0;
    let mData = 0;
    mDates.forEach(d => {
      const p = dailyProgressMap[d] ?? 0;
      mSum += p;
      if (p > 0) mData++;
    });

    const monthlyPerformance = mDates.length > 0
      ? Number((mSum / mDates.length).toFixed(2))
      : 0;

    const mKpi = getKpiRating(monthlyPerformance);

    return {
      month:             mi,
      monthName:         MONTH_NAMES[mi],
      monthlyPerformance,
      totalWorkingDays:  mDates.length,
      daysWithData:      mData,
      rating:            mKpi.rating,
    };
  });

  return {
    empId,
    year,
    ...result,
    months,
    rating: kpi.rating,
    ratingEmoji: kpi.emoji,
    ratingColor: kpi.color,
  };
};


/**
 * All-employee KPI leaderboard for a given month
 * Single DB round-trip per table, then all math in JS.
 */
const getAllEmployeesMonthlyKpi = async (year, month) => {

  const startISO = toISO(new Date(year, month, 1));
  const endISO   = toISO(new Date(year, month + 1, 0));
  const workingDates = getWorkingDatesInRange(startISO, endISO);

  // ── Fetch all employees ──────────────────────────────────
  const employees = await query(
    `SELECT empId, name, role
     FROM users
     WHERE role IN ('EMPLOYEE', 'TL')
     ORDER BY name ASC`
  );

  // ── Bulk-fetch tasks for the month ───────────────────────
  const [directRows, splitRows] = await Promise.all([

    query(
      `SELECT
         t.id,
         tp.emp_id,
         DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
         DATE_FORMAT(t.end_date,   '%Y-%m-%d') AS end_date,
         COALESCE(tp.overall_progress, 0)      AS progress,
         'direct'                               AS source
       FROM tasks t
       JOIN task_progress tp ON tp.task_id = t.id
       WHERE DATE(t.end_date)   >= ?
         AND DATE(t.start_date) <= ?`,
      [startISO, endISO]
    ),

    query(
      `SELECT
         ts.id,
         ts.employee_id                          AS emp_id,
         ts.parent_task_id                       AS parentTaskId,
         DATE_FORMAT(ts.start_date, '%Y-%m-%d')  AS start_date,
         DATE_FORMAT(ts.end_date,   '%Y-%m-%d')  AS end_date,
         COALESCE(ts.progress, 0)                AS progress,
         'split'                                  AS source
       FROM task_splits ts
       WHERE DATE(ts.end_date)   >= ?
         AND DATE(ts.start_date) <= ?`,
      [startISO, endISO]
    ),
  ]);

  // Index by emp_id
  const directByEmp = {};
  const splitByEmp  = {};

  directRows.forEach(r => {
    (directByEmp[r.emp_id] ??= []).push(r);
  });
  splitRows.forEach(r => {
    (splitByEmp[r.emp_id] ??= []).push(r);
  });

  // ── Compute KPI per employee ──────────────────────────────
  const results = employees.map(emp => {

    const direct = directByEmp[emp.empId] || [];
    const splits = splitByEmp[emp.empId]  || [];
    const splitParentIds = new Set(
      splits.filter(t => t.parentTaskId != null).map(t => String(t.parentTaskId))
    );

    const dailyProgressMap = {};

    for (const date of workingDates) {
      if (isFuture(date)) {
        dailyProgressMap[date] = 0;
        continue;
      }

      const dayDirect = direct.filter(
        t =>
          !splitParentIds.has(String(t.id)) &&
          t.start_date <= date &&
          t.end_date   >= date
      );
      const daySplit = splits.filter(
        t => t.start_date <= date && t.end_date >= date
      );

      const dayTasks  = deduplicateTasks(dayDirect, daySplit);
      const { dailyPerformance } = calcDailyMetrics(dayTasks, date);
      dailyProgressMap[date] = dailyPerformance;
    }

    const { monthlyPerformance, totalWorkingDays, totalProgress } =
      calcMonthlyPerformance({ dailyProgressMap }, year, month);

    const kpi = getKpiRating(monthlyPerformance);

    return {
      empId:             emp.empId,
      name:              emp.name,
      role:              emp.role,
      monthlyPerformance,
      totalWorkingDays,
      totalProgress,
      rating:            kpi.rating,
    };
  });

  results.sort((a, b) => b.monthlyPerformance - a.monthlyPerformance);
  results.forEach((r, i) => { r.rank = i + 1; });

  return { year, month, employees: results };
};


// ─────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────

module.exports = {
  // Low-level helpers (useful for custom routes)
  fetchMergedTasksForDate,
  deduplicateTasks,
  calcDailyMetrics,
  buildDailyProgressMap,

  // High-level KPI functions (use in Express routes)
  getDailyKpi,
  getWeeklyKpi,
  getMonthlyKpi,
  getYearlyKpi,
  getAllEmployeesMonthlyKpi,
};
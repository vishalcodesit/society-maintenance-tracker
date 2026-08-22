const MS_PER_DAY = 24 * 60 * 60 * 1000;

// A complaint is overdue when it is not yet Resolved and has been open longer
// than the configurable threshold. Computed on read (never stored) so it is
// always correct regardless of when it is queried.
function isOverdue(complaint, thresholdDays) {
  if (complaint.status === "RESOLVED") return false;
  const ageMs = Date.now() - new Date(complaint.createdAt).getTime();
  return ageMs > thresholdDays * MS_PER_DAY;
}

function withOverdueFlag(complaint, thresholdDays) {
  return { ...complaint, isOverdue: isOverdue(complaint, thresholdDays) };
}

module.exports = { isOverdue, withOverdueFlag, MS_PER_DAY };

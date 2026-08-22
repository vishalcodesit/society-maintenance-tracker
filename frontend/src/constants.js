export const CATEGORIES = ["PLUMBING", "ELECTRICAL", "CLEANING", "SECURITY", "ELEVATOR", "PARKING", "STRUCTURAL", "OTHER"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
export const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"];

export function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

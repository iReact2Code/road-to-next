export async function saveTeacherAvailability(data: Record<string, unknown>) {
  return fetch("/api/teacher/availability", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" },
  });
}

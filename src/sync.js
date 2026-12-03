// Upload local reports, download the server's, and merge them by id
export async function syncReports(localReports, deletedIds) {
  const response = await fetch("/api/reports");
  if (!response.ok) throw new Error("Server error");
  const serverReports = await response.json();

  const merged = [...localReports];
  serverReports.forEach((report) => {
    const known = merged.some((item) => item.id === report.id);
    if (!known && !deletedIds.includes(report.id)) merged.push(report);
  });
  merged.sort((a, b) => b.id.localeCompare(a.id));

  const upload = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(merged),
  });
  if (!upload.ok) throw new Error("Upload failed");
  return merged;
}

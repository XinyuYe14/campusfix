// Merge by id: the newest edit wins, deleted reports are skipped
export async function syncReports(localReports, deletedIds) {
  const response = await fetch("/api/reports");
  if (!response.ok) throw new Error("Server error");
  const serverReports = await response.json();

  const merged = [...localReports];
  serverReports.forEach((report) => {
    const index = merged.findIndex((item) => item.id === report.id);
    if (index === -1) {
      if (!deletedIds.includes(report.id)) merged.push(report);
    } else if ((report.updatedAt || 0) > (merged[index].updatedAt || 0)) {
      merged[index] = report;
    }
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

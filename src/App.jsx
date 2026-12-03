import { useState, useEffect } from "react";
import "./App.css";
import usePersistedState from "./usePersistedState";
import { db } from "./db";
import CATEGORIES from "./categories";
import ReportForm from "./components/ReportForm";
import Report from "./components/Report";
import { syncReports } from "./sync";

function App() {
  const [reports, setReports] = usePersistedState("reports", []);
  const [filter, setFilter] = useState("All");
  const [isOnline, setOnline] = useState(navigator.onLine);
  const [deletedIds, setDeletedIds] = usePersistedState("deletedIds", []);
  const [syncStatus, setSyncStatus] = useState("Not synced yet");

  // Sync with server
  async function handleSync() {
    if (!navigator.onLine) {
      setSyncStatus("Offline: reports will sync when you are back online");
      return;
    }
    setSyncStatus("Syncing...");
    try {
      const merged = await syncReports(reports, deletedIds);
      setReports(merged);
      setSyncStatus("Synced at " + new Date().toLocaleTimeString());
    } catch {
      setSyncStatus("Sync failed, your reports are still saved on this device");
    }
  }

  // Connection status
  useEffect(() => {
    function goOnline() {
      setOnline(true);
      handleSync();
    }
    function goOffline() {
      setOnline(false);
    }
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  });

  // Create
  async function addReport(data, photo) {
    const newReport = {
      id: "report-" + Date.now(),
      category: data.category,
      note: data.note,
      location: data.location,
      direction: data.direction,
      tilt: data.tilt,
      createdAt: new Date().toLocaleString(),
      updatedAt: Date.now(),
    };
    setReports([newReport, ...reports]);
    if (photo) {
      await db.photos.put({ id: newReport.id, photo: photo });
    }
  }

  // Update
  function editReport(id, category, note) {
    const updatedReports = reports.map((report) => {
      if (report.id === id) {
        return { ...report, category: category, note: note, updatedAt: Date.now() };
      }
      return report;
    });
    setReports(updatedReports);
  }

  // Delete
  async function deleteReport(id) {
    setReports(reports.filter((report) => report.id !== id));
    setDeletedIds([...deletedIds, id]);
    await db.photos.delete(id);
  }

  // Read
  const filteredReports =
    filter === "All" ? reports : reports.filter((report) => report.category === filter);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>CampusFix</h1>
        <p>Report broken things you find on campus.</p>
      </header>

      <section className="sync-bar">
        <span>{syncStatus}</span>
        <button type="button" className="btn btn-light" onClick={handleSync} disabled={!isOnline}>
          Sync now
        </button>
      </section>

      {!isOnline && (
        <p className="offline">You are offline. Reports are still saved on this device.</p>
      )}

      <main>
        {/* Form */}
        <ReportForm addReport={addReport} />

        {/* Report list */}
        <section className="list-header">
          <h2>
            {filteredReports.length} {filteredReports.length === 1 ? "report" : "reports"}
          </h2>
          <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter by category">
            <option>All</option>
            {CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </section>

        <ul className="report-list">
          {filteredReports.map((report) => (
            <Report key={report.id} report={report} editReport={editReport} deleteReport={deleteReport} />
          ))}
        </ul>
      </main>
    </div>
  );
}

export default App;

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import CATEGORIES from "../categories";
import Camera from "./Camera";
import { toCompassPoint, toTiltLabel } from "../compass";

function Report(props) {
  const report = props.report;
  const [isEditing, setEditing] = useState(false);
  const [category, setCategory] = useState(report.category);
  const [note, setNote] = useState(report.note);
  const [showCamera, setShowCamera] = useState(false);

  // Read the photo from IndexedDB
  const photo = useLiveQuery(() => db.photos.get(report.id), [report.id]);

  function startEdit() {
    setCategory(report.category);
    setNote(report.note);
    setEditing(true);
  }

  function handleDelete() {
    if (window.confirm("Delete this report?")) {
      props.deleteReport(report.id);
    }
  }

  function handleSave(event) {
    event.preventDefault();
    if (note.trim() === "") return;
    props.editReport(report.id, category, note);
    setEditing(false);
  }

  function handleCancel() {
    setCategory(report.category);
    setNote(report.note);
    setEditing(false);
  }

  async function handleCapture(imageSrc) {
    await db.photos.put({ id: report.id, photo: imageSrc });
    setShowCamera(false);
  }

  // Share with other people
  async function handleShare() {
    let text = report.category + ": " + report.note + "\nReported: " + report.createdAt;
    if (report.location) {
      text += "\nMap: https://www.openstreetmap.org/?mlat=" + report.location.latitude + "&mlon=" + report.location.longitude;
    }
    if (report.direction !== undefined && report.direction !== null) {
      text += "\nFacing: " + toCompassPoint(report.direction) + " (" + report.direction + "°)";
    }
    if (report.tilt !== undefined && report.tilt !== null) {
      text += "\nCamera: " + toTiltLabel(report.tilt) + " (" + report.tilt + "°)";
    }

    if (navigator.share) {
      const shareData = { title: "CampusFix report", text: text };
      if (photo) {
        const blob = await fetch(photo.photo).then((response) => response.blob());
        const file = new File([blob], "report.jpg", { type: "image/jpeg" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        }
      }
      try {
        await navigator.share(shareData);
      } catch {
        return;
      }
    } else {
      window.location.href = "mailto:?subject=" + encodeURIComponent("CampusFix report") + "&body=" + encodeURIComponent(text);
    }
  }

  const editTemplate = (
    <form className="report-edit" onSubmit={handleSave}>
      <label htmlFor={"category-" + report.id}>Category</label>
      <select
        id={"category-" + report.id}
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        {CATEGORIES.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>

      <label htmlFor={"note-" + report.id}>Description</label>
      <textarea
        id={"note-" + report.id}
        rows="3"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />

      <div className="btn-row">
        <button type="button" className="btn btn-light" onClick={handleCancel}>
          Cancel
        </button>
        <button type="submit" className="btn">
          Save
        </button>
      </div>
    </form>
  );

  const viewTemplate = (
    <div>
      <span className="tag">{report.category}</span>
      <p className="note">{report.note}</p>
      <p className="meta">{report.createdAt}</p>

      {report.location && (
        <p className="meta">
          <a
            href={`https://www.openstreetmap.org/?mlat=${report.location.latitude}&mlon=${report.location.longitude}#map=18/${report.location.latitude}/${report.location.longitude}`}
            target="_blank"
            rel="noreferrer"
          >
            View on map ({report.location.latitude.toFixed(5)}, {report.location.longitude.toFixed(5)})
          </a>
        </p>
      )}

      {report.direction !== undefined && report.direction !== null && (
        <p className="meta">
          Facing: {toCompassPoint(report.direction)} ({report.direction}°)
          {report.tilt !== undefined && report.tilt !== null && ` · Camera ${toTiltLabel(report.tilt)} (${report.tilt}°)`}
        </p>
      )}

      {photo && <img className="photo" src={photo.photo} alt={"Photo of " + report.note} />}
      {showCamera && <Camera onCapture={handleCapture} onClose={() => setShowCamera(false)} />}

      <div className="btn-row">
        <button type="button" className="btn btn-light" onClick={startEdit}>
          Edit
        </button>
        <button type="button" className="btn btn-light" onClick={() => setShowCamera(true)}>
          {photo ? "Retake photo" : "Take photo"}
        </button>
        <button type="button" className="btn btn-light" onClick={handleShare}>
          Share
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );

  return <li className="card report">{isEditing ? editTemplate : viewTemplate}</li>;
}

export default Report;

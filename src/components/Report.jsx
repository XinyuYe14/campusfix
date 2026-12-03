import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import CATEGORIES from "../categories";
import Camera from "./Camera";

function Report(props) {
  const report = props.report;
  const [isEditing, setEditing] = useState(false);
  const [category, setCategory] = useState(report.category);
  const [note, setNote] = useState(report.note);
  const [showCamera, setShowCamera] = useState(false);

  // Read the photo from IndexedDB
  const photo = useLiveQuery(() => db.photos.get(report.id), [report.id]);

  function handleSave(event) {
    event.preventDefault();
    if (note === "") return;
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

      {photo && <img className="photo" src={photo.photo} alt={"Photo of " + report.note} />}
      {showCamera && <Camera onCapture={handleCapture} onClose={() => setShowCamera(false)} />}

      <div className="btn-row">
        <button type="button" className="btn btn-light" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button type="button" className="btn btn-light" onClick={() => setShowCamera(true)}>
          {photo ? "Retake photo" : "Take photo"}
        </button>
        <button type="button" className="btn btn-danger" onClick={() => props.deleteReport(report.id)}>
          Delete
        </button>
      </div>
    </div>
  );

  return <li className="card report">{isEditing ? editTemplate : viewTemplate}</li>;
}

export default Report;

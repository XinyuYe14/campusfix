import { useState } from "react";
import CATEGORIES from "../categories";
import Camera from "./Camera";

function ReportForm(props) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState("");
  const [photo, setPhoto] = useState(null);
  const [showCamera, setShowCamera] = useState(false);

  // Geolocation
  function handleLocate() {
    if (!("geolocation" in navigator)) {
      setStatus("Geolocation is not supported by your browser");
      return;
    }
    setStatus("Locating...");
    navigator.geolocation.getCurrentPosition(success, error);
  }

  function success(position) {
    setLocation({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    });
    setStatus("");
  }

  function error() {
    setStatus("Unable to retrieve your location");
  }

  // Camera
  function handleCapture(imageSrc) {
    setPhoto(imageSrc);
    setShowCamera(false);
  }

  // Submit
  function handleSubmit(event) {
    event.preventDefault();
    if (note.trim() === "") {
      setStatus("Please write a description first");
      return;
    }
    props.addReport({ category: category, note: note, location: location }, photo);
    setNote("");
    setLocation(null);
    setPhoto(null);
    setStatus("");
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>New report</h2>

      <label htmlFor="category">Category</label>
      <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}>
        {CATEGORIES.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>

      <label htmlFor="note">Description</label>
      <textarea
        id="note"
        rows="3"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="What is the problem?"
      />

      <div className="btn-row">
        <button type="button" className="btn btn-light" onClick={handleLocate}>
          {location ? "Update location" : "Add location"}
        </button>
        <button type="button" className="btn btn-light" onClick={() => setShowCamera(true)}>
          {photo ? "Retake photo" : "Take photo"}
        </button>
      </div>

      {status && <p className="status">{status}</p>}
      {location && (
        <p className="meta">
          Location: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
        </p>
      )}

      {showCamera && <Camera onCapture={handleCapture} onClose={() => setShowCamera(false)} />}
      {photo && <img className="photo" src={photo} alt="Report preview" />}

      <button type="submit" className="btn btn-main">
        Add report
      </button>
    </form>
  );
}

export default ReportForm;

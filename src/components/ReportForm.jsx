import { useState } from "react";
import CATEGORIES from "../categories";
import Camera from "./Camera";
import { toCompassPoint, toTiltLabel } from "../compass";

function ReportForm(props) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [location, setLocation] = useState(null);
  const [direction, setDirection] = useState(null);
  const [tilt, setTilt] = useState(null);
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

  // Compass
  function handleCompass() {
    if (!("DeviceOrientationEvent" in window)) {
      setStatus("Compass is not supported on this device");
      return;
    }
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission()
        .then((result) => {
          if (result === "granted") {
            readCompass();
          } else {
            setStatus("Compass permission was denied");
          }
        })
        .catch(() => setStatus("Compass permission was denied"));
    } else {
      readCompass();
    }
  }

  function readCompass() {
    setStatus("Reading compass...");
    const eventName = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    let found = false;

    function onOrientation(event) {
      let heading = null;
      if (event.webkitCompassHeading !== undefined) {
        heading = event.webkitCompassHeading;
      } else if (event.alpha !== null) {
        heading = 360 - event.alpha;
      }
      if (heading === null) return;
      found = true;
      window.removeEventListener(eventName, onOrientation);
      setDirection(Math.round(heading) % 360);
      // Tilt: beta is 0 when the phone lies flat, 90 when upright
      if (event.beta !== null) setTilt(Math.round(event.beta - 90));
      setStatus("");
    }

    window.addEventListener(eventName, onOrientation);
    setTimeout(() => {
      window.removeEventListener(eventName, onOrientation);
      if (!found) setStatus("No compass found on this device");
    }, 3000);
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
    props.addReport({ category: category, note: note, location: location, direction: direction, tilt: tilt }, photo);
    setNote("");
    setLocation(null);
    setDirection(null);
    setTilt(null);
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
        <button type="button" className="btn btn-light" onClick={handleCompass}>
          {direction !== null ? "Update direction" : "Add direction"}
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

      {direction !== null && (
        <p className="meta">
          Facing: {toCompassPoint(direction)} ({direction}°)
          {tilt !== null && ` · Camera ${toTiltLabel(tilt)} (${tilt}°)`}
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

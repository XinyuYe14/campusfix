import { useRef, useCallback } from "react";
import Webcam from "react-webcam";

const videoConstraints = {
  width: 1280,
  height: 720,
  facingMode: "environment",
};

function Camera(props) {
  const webcamRef = useRef(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    props.onCapture(imageSrc);
  }, [webcamRef, props]);

  return (
    <div className="camera">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={videoConstraints}
        className="camera-video"
      />
      <div className="btn-row">
        <button type="button" className="btn" onClick={capture}>
          Capture
        </button>
        <button type="button" className="btn btn-light" onClick={props.onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default Camera;

// ImageToText.js
import { useCallback, useEffect, useState } from 'react';
import { createWorker } from 'tesseract.js';


function ImageToText() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [textResult, setTextResult] = useState("");
  const [loading, setLoading] = useState(false); // State for loading
  const [statusMessage, setStatusMessage] = useState(""); // State for status messages
  const [worker, setWorker] = useState(null); // State for worker

  // Initialize worker
  useEffect(() => {
    const initializeWorker = async () => {
      const newWorker = createWorker();
      await newWorker.load();
      await newWorker.loadLanguage("eng+hin+fra+spa");
      await newWorker.initialize("eng+hin+fra+spa");
      setWorker(newWorker);
    };

    initializeWorker();

    // Cleanup worker on component unmount
    return () => {
      if (worker) {
        worker.terminate();
      }
    };
  }, []); // Empty dependency array to run only once

  const convertImageToText = useCallback(async () => {
    if (!selectedImage || !worker) return;

    setLoading(true); // Start loading
    setStatusMessage("Loading, please wait..."); // Set status message

    try {
      const { data } = await worker.recognize(selectedImage);
      setTextResult(data.text);
      setStatusMessage("Text extracted successfully!"); // Set success message
    } catch (error) {
      console.error("Error recognizing text:", error);
      setStatusMessage("Failed to extract text."); // Set error message
    } finally {
      setLoading(false); // End loading
    }
  }, [worker, selectedImage]);

  useEffect(() => {
    convertImageToText();
  }, [selectedImage, convertImageToText]);

  const handleChangeImage = e => {
    if (e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
      setTextResult(""); // Clear previous results
      setStatusMessage(""); // Clear previous status message
    } else {
      setSelectedImage(null);
      setTextResult("");
      setStatusMessage("");
    }
  };

  return (
    <div>
      <div className="input-wrapper">
        <label htmlFor="upload">Upload Image</label>
        <input type="file" id="upload" accept="image/*" onChange={handleChangeImage} />
      </div>

      <div className="result">
        {selectedImage && (
          <div className="box-image">
            <img src={URL.createObjectURL(selectedImage)} alt="thumb" />
          </div>
        )}
        {loading && (
          <div className="box-p">
            <p>Loading, please wait...</p>
          </div>
        )}
        {textResult && !loading && (
          <div className="box-p">
            <p>{textResult}</p>
            <p>Text extracted successfully!</p>
          </div>
        )}
        {!textResult && !loading && statusMessage && (
          <div className="box-p">
            <p>{statusMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageToText;

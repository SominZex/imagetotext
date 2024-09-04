import React, { useState } from 'react';
import { pdfjs } from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.css'; // Import default styles
import './PdfToText.css'; // Optional, for any specific styling

// Function to extract text from PDF
const extractTextFromPDF = async (pdfData) => {
  const pdf = await pdfjs.getDocument({ data: pdfData }).promise;
  const numPages = pdf.numPages;
  let extractedText = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item) => item.str).join(" ");
    extractedText.push(text);
  }

  return extractedText;
};

const PdfToText = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [textResult, setTextResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(1);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      setPages([]);
      setTextResult("");
      setSelectedPage(1);
    } else {
      alert("Please select a valid PDF file.");
    }
  };

  const handleExtractText = async () => {
    if (!pdfFile) return;

    setLoading(true);
    const fileReader = new FileReader();
    fileReader.readAsArrayBuffer(pdfFile);

    fileReader.onload = async () => {
      const pdfData = new Uint8Array(fileReader.result);
      try {
        const extractedText = await extractTextFromPDF(pdfData);
        setPages(extractedText);
        setTextResult(extractedText[0]);
      } catch (error) {
        console.error("Error extracting text:", error);
        alert("Error extracting text from PDF.");
      } finally {
        setLoading(false);
      }
    };
  };

  const handlePageChange = (event) => {
    const pageIndex = event.target.value - 1;
    setSelectedPage(parseInt(event.target.value));
    setTextResult(pages[pageIndex] || "");
  };

  const handleDownload = () => {
    const blob = new Blob([textResult], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted-text.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pdf-to-text">
      <h1>PDF to Text Extractor</h1>
      <input type="file" accept="application/pdf" onChange={handleFileChange} />
      <button onClick={handleExtractText} disabled={loading}>Upload and Extract Text</button>

      {loading && <p>Loading...</p>}

      {pdfFile && (
        <div className="pdf-viewer">
          <iframe
            src={URL.createObjectURL(pdfFile)}
            style={{ width: '100%', height: '750px' }}
            title="PDF Viewer"
            frameBorder="0"
          />
        </div>
      )}

      {pages.length > 0 && (
        <div className="results">
          <span>Select Page:</span>
          <select onChange={handlePageChange} value={selectedPage}>
            {pages.map((_, index) => (
              <option key={index} value={index + 1}>{index + 1}</option>
            ))}
          </select>
          <textarea value={textResult} readOnly />
          <button onClick={handleDownload}>Download Extracted Text</button>
        </div>
      )}
    </div>
  );
};

export default PdfToText;

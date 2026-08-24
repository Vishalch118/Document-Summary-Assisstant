import { useState } from "react";
import Header from "./components/Header";
import UploadZone from "./components/UploadZone";
import LengthSelector from "./components/LengthSelector";
import SummaryPanel from "./components/SummaryPanel";
import { summarizeDocument } from "./api/documentApi";

export default function App() {
  const [file, setFile] = useState(null);
  const [length, setLength] = useState("medium");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleFileSelect(selectedFile, err) {
    setError(err || null);
    setFile(selectedFile);
    setResult(null);
  }

  function handleFileClear() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function handleSubmit() {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await summarizeDocument(file, length);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Header />

      <div className="workspace">
        <div>
          <div className="panel">
            <UploadZone
              file={file}
              onFileSelect={handleFileSelect}
              onFileClear={handleFileClear}
            />
          </div>

          <div className="panel">
            <LengthSelector value={length} onChange={setLength} />

            <button
              type="button"
              className="summarize-btn"
              disabled={!file || isLoading}
              onClick={handleSubmit}
            >
              {isLoading ? (
                <>
                  <span className="spinner" /> Summarizing…
                </>
              ) : (
                "Generate summary"
              )}
            </button>

            {error && <div className="error-banner">{error}</div>}
          </div>
        </div>

        <SummaryPanel result={result} isLoading={isLoading} />
      </div>
    </div>
  );
}

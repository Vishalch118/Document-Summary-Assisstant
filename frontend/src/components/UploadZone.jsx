import { useRef, useState } from "react";

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];

export default function UploadZone({ file, onFileSelect, onFileClear }) {
  const inputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);

  function handleFiles(fileList) {
    const selected = fileList?.[0];
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      onFileSelect(null, "Please upload a PDF, PNG, JPG, or WEBP file.");
      return;
    }
    onFileSelect(selected, null);
  }

  return (
    <div>
      <p className="panel-label">01 — Upload a document</p>

      {!file ? (
        <div
          className={`dropzone ${isDragActive ? "is-active" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragActive(true);
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <svg
            className="dropzone-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 16V4M12 4L7 9M12 4l5 5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="dropzone-title">Drop a file, or click to browse</p>
          <p className="dropzone-hint">PDF · PNG · JPG · WEBP — up to 10MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            style={{ display: "none" }}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      ) : (
        <div className="file-chip">
          <span>
            📄 {file.name} · {(file.size / 1024).toFixed(0)} KB
          </span>
          <button type="button" onClick={onFileClear}>
            remove
          </button>
        </div>
      )}
    </div>
  );
}

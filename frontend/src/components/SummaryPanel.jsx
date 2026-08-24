function highlightFirstSentence(text) {
  if (!text) return null;
  const match = text.match(/^(.*?[.!?])(\s|$)/);
  if (!match) return <span>{text}</span>;

  const [, firstSentence] = match;
  const rest = text.slice(firstSentence.length);

  return (
    <>
      <span className="hl">{firstSentence}</span>
      {rest}
    </>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path
          d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M15 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3>No document yet</h3>
      <p>Upload a PDF or scanned image on the left, pick a summary length, and it'll appear here — highlighted like notes on a page.</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="loading-page">
      <div className="loading-bar" />
      <span>reading document…</span>
    </div>
  );
}

export default function SummaryPanel({ result, isLoading }) {
  return (
    <div className="the-page">
      {isLoading ? (
        <LoadingState />
      ) : !result ? (
        <EmptyState />
      ) : (
        <>
          <div className="page-meta-row">
            <span>{result.fileName}</span>
            <span className="badge">
              {result.extractionSource === "ocr" ? "OCR extracted" : "PDF parsed"}
            </span>
            <span>{result.characterCount.toLocaleString()} characters read</span>
          </div>

          <div className="summary-text">
            {highlightFirstSentence(result.summary)}
          </div>

          {result.keyPoints?.length > 0 && (
            <>
              <p className="key-points-title">Key points</p>
              <ul className="key-points">
                {result.keyPoints.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}

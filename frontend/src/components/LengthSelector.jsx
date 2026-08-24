const OPTIONS = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
];

export default function LengthSelector({ value, onChange }) {
  return (
    <div>
      <p className="panel-label">02 — Choose summary length</p>
      <div className="length-options">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`length-btn ${value === opt.id ? "active" : ""}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const multer = require("multer");

function errorHandler(err, req, res, next) {
  console.error("[error]", err.message);

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File is too large." });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.message?.includes("GROQ_API_KEY")) {
    return res.status(500).json({ error: err.message });
  }

  // Extraction / validation errors we threw intentionally
  if (
    err.message?.includes("No extractable text") ||
    err.message?.includes("No text could be detected") ||
    err.message?.includes("Unsupported file type") ||
    err.message?.includes("Cannot extract text")
  ) {
    return res.status(422).json({ error: err.message });
  }

  return res.status(500).json({
    error: "Something went wrong while processing your document. Please try again.",
  });
}

module.exports = errorHandler;

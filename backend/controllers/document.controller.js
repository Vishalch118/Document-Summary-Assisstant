const { extractText } = require("../services/extraction.service");
const { generateSummary } = require("../services/groq.service");

const VALID_LENGTHS = ["short", "medium", "long"];

async function summarizeDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded. Attach a PDF or image under the 'document' field.",
      });
    }

    const length = VALID_LENGTHS.includes(req.body.length)
      ? req.body.length
      : "medium";

    const { text, pageCount, source } = await extractText(
      req.file.buffer,
      req.file.mimetype
    );

    const { summary, keyPoints } = await generateSummary(text, length);

    return res.json({
      fileName: req.file.originalname,
      extractionSource: source, // 'pdf' | 'ocr'
      pageCount: pageCount || null,
      characterCount: text.length,
      length,
      summary,
      keyPoints,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { summarizeDocument };

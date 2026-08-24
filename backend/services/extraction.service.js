const pdfParse = require("pdf-parse");
const Tesseract = require("tesseract.js");

/**
 * Extracts raw text from an uploaded file buffer.
 * - PDFs are parsed directly (pdf-parse).
 * - Images are run through Tesseract OCR.
 *
 * @param {Buffer} buffer - the file buffer from multer
 * @param {string} mimetype - the uploaded file's mime type
 * @returns {Promise<{ text: string, pageCount?: number, source: 'pdf' | 'ocr' }>}
 */
async function extractText(buffer, mimetype) {
  if (mimetype === "application/pdf") {
    return extractFromPdf(buffer);
  }

  if (mimetype.startsWith("image/")) {
    return extractFromImage(buffer);
  }

  throw new Error(`Cannot extract text from mime type: ${mimetype}`);
}

async function extractFromPdf(buffer) {
  const data = await pdfParse(buffer);
  const text = (data.text || "").trim();

  if (!text) {
    throw new Error(
      "No extractable text found in this PDF. It may be a scanned/image-only PDF - try converting the pages to images and uploading those instead."
    );
  }

  return {
    text,
    pageCount: data.numpages,
    source: "pdf",
  };
}

async function extractFromImage(buffer) {
  const {
    data: { text },
  } = await Tesseract.recognize(buffer, "eng", {
    // logger left silent in production; flip to console.log for local debugging
    logger: () => {},
  });

  const cleaned = (text || "").trim();

  if (!cleaned) {
    throw new Error(
      "No text could be detected in this image. Try a clearer, higher-resolution scan."
    );
  }

  return {
    text: cleaned,
    source: "ocr",
  };
}

module.exports = { extractText };

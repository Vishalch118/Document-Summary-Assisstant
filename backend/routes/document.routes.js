const express = require("express");
const upload = require("../config/multerConfig");
const { summarizeDocument } = require("../controllers/document.controller");

const router = express.Router();

// POST /api/documents/summarize  (multipart/form-data: document, length)
router.post("/summarize", upload.single("document"), summarizeDocument);

module.exports = router;

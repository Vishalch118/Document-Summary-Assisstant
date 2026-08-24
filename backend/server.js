require("dotenv").config();
console.log("GROQ_MODEL =", process.env.GROQ_MODEL);
const express = require("express");
const cors = require("cors");

const documentRoutes = require("./routes/document.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/documents", documentRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Central error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Document Summary Assistant backend running on port ${PORT}`);
});

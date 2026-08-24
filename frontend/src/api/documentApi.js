import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Uploads a document and returns its generated summary.
 * @param {File} file
 * @param {'short'|'medium'|'long'} length
 */
export async function summarizeDocument(file, length) {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("length", length);

  try {
    const { data } = await axios.post(
      `${API_URL}/documents/summarize`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data;
  } catch (err) {
    const message =
      err.response?.data?.error ||
      err.message ||
      "Something went wrong while summarizing your document.";
    throw new Error(message);
  }
}

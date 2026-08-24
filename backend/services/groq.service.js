const Groq = require("groq-sdk");

let client = null;
function getClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error(
      "GROQ_API_KEY is not set. Add it to your backend .env file."
    );
  }
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

// Roughly caps how much extracted text we send to the model.
// Groq's free-tier models comfortably handle well beyond this, but
// capping keeps requests fast and avoids edge-case token-limit errors
// on very large documents.
const MAX_INPUT_CHARS = 60000;

const LENGTH_CONFIG = {
  short: {
    instruction:
      "Write a concise summary in 2-4 sentences (roughly 60-100 words). Capture only the single most important takeaway.",
    max_tokens: 3000,
  },
  medium: {
    instruction:
      "Write a summary in 3-5 sentences covering the most important information.",
    max_tokens: 4000,
  },
  long: {
    instruction:
      "Write a thorough summary covering the major points, important details, numbers, and names.",
    max_tokens: 6000,
  },
};

/**
 * Generates a summary of the given text via the Groq chat completions API.
 * @param {string} text - extracted document text
 * @param {'short'|'medium'|'long'} length
 * @returns {Promise<{ summary: string, keyPoints: string[] }>}
 */
async function generateSummary(text, length = "medium") {
  const config = LENGTH_CONFIG[length] || LENGTH_CONFIG.medium;
  const truncated =
    text.length > MAX_INPUT_CHARS
      ? text.slice(0, MAX_INPUT_CHARS) + "\n\n[...document truncated...]"
      : text;

  const systemPrompt = `
You are a document summarization assistant.

Analyze the document provided by the user and create an accurate summary.

IMPORTANT:
You MUST return ONLY a valid JSON object.
Do NOT return Markdown.
Do NOT use code fences such as \`\`\`json.
Do NOT include any explanation before or after the JSON.
The response must be valid JSON that can be parsed directly using JSON.parse().

Return exactly this JSON structure:

{
  "summary": "The document summary goes here.",
  "keyPoints": [
    "Important point 1",
    "Important point 2",
    "Important point 3"
  ]
}

Rules:
- "summary" must be a string.
- "keyPoints" must be an array of strings.
- Use double quotes for all JSON keys and string values.
- Do not include trailing commas.
- Do not include any fields other than "summary" and "keyPoints".
- If there are no key points, return an empty array.

Summary length requirement:
${config.instruction}
`;

  const completion = await getClient().chat.completions.create({
  model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
  temperature: 0.3,
  max_tokens: config.max_tokens,
  response_format: {
    type: "json_schema",
    json_schema: {
      name: "document_summary",
      strict: true,
      schema: {
        type: "object",
        properties: {
          summary: {
            type: "string",
          },
          keyPoints: {
            type: "array",
            items: {
              type: "string",
            },
          },
        },
        required: ["summary", "keyPoints"],
        additionalProperties: false,
      },
    },
  },
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Document text:\n\n${truncated}` },
  ],
});

  const raw = completion.choices?.[0]?.message?.content || "{}";

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    // Fallback: if the model didn't return clean JSON, wrap the raw text.
    parsed = { summary: raw.trim(), keyPoints: [] };
  }

  return {
    summary: parsed.summary || "",
    keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
  };
}

module.exports = { generateSummary };

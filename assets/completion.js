// Distinguish an unusable completion from transport, authentication and cancellation errors.
export class CompletionError extends Error {}

export function readCompletion(body, { ping = false } = {}) {
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    throw new CompletionError(body.trim()
      ? "The API returned an incomplete or invalid JSON response."
      : "The API returned an empty HTTP response.");
  }
  const choice = payload?.choices?.[0];
  if (!choice) throw new CompletionError("The API returned no completion.");
  if (ping) return "";
  if (choice.finish_reason === "content_filter" || choice.message?.refusal)
    throw new Error("The model declined this request.");
  const content = choice.message?.content;
  const text = Array.isArray(content)
    ? content.filter(part => part?.type === "text").map(part => part.text).join("")
    : typeof content === "string" ? content : "";
  // Some local models include their thinking section inline rather than in a separate field.
  const final = text.replace(/^[\s\S]*?<\/think>/i, "").trim();
  if (!final || /^<think>/i.test(final)) {
    throw new CompletionError(choice.finish_reason === "length"
      ? "The model reached its output limit before producing a final answer. Reduce model reasoning or increase its output limit."
      : "The model returned no final answer. Check the model and its reasoning settings.");
  }
  return final;
}

export function parseModelObject(text) {
  const clean = text.replace(/^`{3}(?:json)?\s*/i, "").replace(/\s*`{3}$/, "").trim();
  try {
    const value = JSON.parse(clean);
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch { /* Report a model-output error, not a raw JSON parser exception. */ }
  throw new CompletionError("The model did not return a complete JSON object. Try a model that supports JSON output.");
}

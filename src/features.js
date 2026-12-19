export function normalizeOrderNote(rawNote, maxLength = 160) {
  if (typeof rawNote !== "string") return "";
  const trimmed = rawNote.trim().replace(/\s+/g, " ");
  return trimmed.slice(0, maxLength);
}

export function attachNoteToCartLine(line, note) {
  return {
    ...line,
    note: normalizeOrderNote(note),
  };
}

// src/services/emailParser.ts
export function extractCleanBody(parsed: { html: any; text: string | any[]; }) {
  if (parsed.html) return parsed.html;
  if (parsed.text && parsed.text.length > 20) return parsed.text;
  return '';
}

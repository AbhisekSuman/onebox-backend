import { queryVectorStore } from "../rag/vectorStore";

export function generateRagReply(emailText: string): string {
  const contextChunks = queryVectorStore(emailText);

  const context = contextChunks.join("\n");

  // Generation layer (LLM substitute)
  if (emailText.toLowerCase().includes("interview")) {
    return `
Thank you for shortlisting my profile.

${context}

I am available for a technical interview.
You can book a suitable slot here:
https://cal.com/example
    `.trim();
  }

  return `
Thank you for reaching out.

${context}

Looking forward to hearing from you.
  `.trim();
}

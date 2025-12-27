import { addToVectorStore } from "./vectorStore";

export function ingestKnowledge() {
  addToVectorStore(
    "We provide a Onebox Email Aggregator that syncs multiple IMAP accounts."
  );

  addToVectorStore(
    "If the lead is interested, share the meeting booking link https://cal.com/example"
  );

  addToVectorStore(
    "Always reply professionally and politely when responding to interviews."
  );
}

// src/services/emailStorage.ts
import elastic from '../config/elastic';
import { extractCleanBody } from './emailParser';
import { processEmail } from './emailProcessor';

function getEmailDocId(accountEmail: string, messageId: string) {
  return `${accountEmail}::${messageId}`;
}

export async function saveEmail({ account, folder, parsed, source }: { account: { email: string }; folder: string; parsed: any; source?: 'INITIAL_SYNC' | 'NEW_MAIL' }) {
  const docId = getEmailDocId(account.email, parsed.messageId);

  await elastic.index({
    index: 'emails',
    id: docId,
    document: {
      subject: parsed.subject,
      body: extractCleanBody(parsed),
      from: parsed.from?.text,
      date: parsed.date,
      folder,
      account: account.email,
      category: null,
      categoryNotified: false
    },
    refresh: "wait_for" // 👈 IMPORTANT

  });

  // 🔹 async processing
  processEmail(
    docId,
    {
      subject: parsed.subject,
      body: extractCleanBody(parsed),
      from: parsed.from?.text
    },
    { source: source || 'NEW_MAIL' }
  );
}
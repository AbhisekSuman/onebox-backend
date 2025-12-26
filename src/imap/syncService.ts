import { createImapClient } from './imapClient';
import elastic from '../config/elastic';
import { categorizeEmail } from '../ai/categorizer';
import { sendSlackNotification } from '../integrations/slack';
import { triggerWebhook } from '../integrations/webhook';
import { simpleParser } from 'mailparser';

interface Account {
  email: string;
  password: string;
  host: string;
}

function extractCleanBody(parsed: any): string {
  // Prefer HTML
  if (parsed.html && parsed.html.trim().length > 0) {
    return parsed.html;
  }

  // Fallback to clean text
  if (parsed.text) {
    const text = parsed.text.trim();

    const looksLikeHeaders =
      text.startsWith('Delivered-To:') ||
      text.startsWith('Received:') ||
      text.startsWith('ARC-') ||
      text.startsWith('DKIM-') ||
      text.startsWith('Authentication-Results:');

    if (!looksLikeHeaders && text.length > 20) {
      return text;
    }
  }

  return '';
}

async function syncAccount(account: Account) {
  const client = createImapClient(account);
  await client.connect();

  console.log(`✅ Connected: ${account.email}`);

  const lock = await client.getMailboxLock('INBOX');

  try {
    const since = new Date();
    since.setDate(since.getDate() - 5);

    for await (const msg of client.fetch(
      { since },
      { envelope: true, source: true }
    )) {
      if (!msg.source) continue;

      // 🔥 Parse email using mailparser
      const parsed = await simpleParser(msg.source);

      const subject = parsed.subject || '';
      const from = parsed.from?.text || '';
      const to = parsed.to?.text || '';
      const body = extractCleanBody(parsed);

      // 🧠 Categorize using clean data
      const category = categorizeEmail(subject, body);

      const emailDoc = {
        account: account.email,
        folder: 'INBOX',
        subject,
        from,
        to,
        date: parsed.date || new Date(),
        body,
        category
      };

      // 🚨 Trigger integrations only for Interested emails
      if (category === 'Interested') {
        await sendSlackNotification(emailDoc);
        await triggerWebhook(emailDoc);
        console.log('🚨 Slack + Webhook triggered');
      }

      // 📦 Store in Elasticsearch
      await elastic.index({
        index: 'emails',
        document: emailDoc
      });

      console.log(`🏷️ ${category} | ${subject}`);
    }
  } finally {
    lock.release();
  }
}

export { syncAccount };

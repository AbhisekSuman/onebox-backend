import { createImapClient } from './imapClient';
import elastic from '../config/elastic';
import { categorizeEmail } from '../ai/categorizer';
import { sendSlackNotification } from '../integrations/slack';
import { triggerWebhook } from '../integrations/webhook';

interface Account {
  email: string;
  password: string;
  host: string;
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
      if (!msg.envelope || !msg.source) continue;

      const category = categorizeEmail(
        msg.envelope.subject || '',
        msg.source.toString()
      );

      const emailDoc = {
        account: account.email,
        folder: 'INBOX',
        subject: msg.envelope.subject || '',
        from: msg.envelope.from?.[0]?.address || '',
        to: msg.envelope.to?.[0]?.address || '',
        date: msg.envelope.date,
        body: msg.source.toString(),
        category // 👈 NEW
      };

      if (category === 'Interested') {
        await sendSlackNotification(emailDoc);
        await triggerWebhook(emailDoc);
        console.log('🚨 Slack + Webhook triggered');
      }


      await elastic.index({
        index: 'emails',
        document: emailDoc
      });

      console.log(`🏷️ ${category} | ${emailDoc.subject}`);

    }
  } finally {
    lock.release();
  }

  client.on('exists', () => {
    console.log(`📩 New email arrived for ${account.email}`);
  });
}

export { syncAccount };

const { createImapClient } = require('./imapClient');
const elastic = require('../config/elastic');
const { categorizeEmail } = require('../ai/categorizer');

async function syncAccount(account) {
  const client = createImapClient(account);
  await client.connect();

  console.log(`✅ Connected: ${account.email}`);

  const lock = await client.getMailboxLock('INBOX');

  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    for await (const msg of client.fetch(
      { since },
      { envelope: true, source: true }
    )) {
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

module.exports = { syncAccount };

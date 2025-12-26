import { ImapFlow } from 'imapflow';

interface Account {
  email: string;
  password: string;
  host: string;
}

function createImapClient(account: any) {
  const client = new ImapFlow({
    host: account.host || 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: {
      user: account.email,
      pass: account.password
    },

    // 🔥 IMPORTANT SETTINGS
    socketTimeout: 10 * 60 * 1000, // 10 minutes
    greetingTimeout: 30 * 1000,    // 30 seconds
    logger: false
  });

  client.on('error', (err) => {
    console.error('📡 IMAP ERROR:', err.code, err.message);
  });

  return client;
}

export { createImapClient };

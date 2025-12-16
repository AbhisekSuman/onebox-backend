import { ImapFlow } from 'imapflow';

interface Account {
  email: string;
  password: string;
  host: string;
}

function createImapClient(account: Account) {
  return new ImapFlow({
    host: account.host,
    port: 993,
    secure: true,
    logger: false, // 🔇 disable pino logs
    auth: {
      user: account.email,
      pass: account.password
    }
  });
}

export { createImapClient };

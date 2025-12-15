const { ImapFlow } = require('imapflow');

function createImapClient(account) {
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

module.exports = { createImapClient };

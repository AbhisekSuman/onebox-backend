import Imap from 'imap';

export function createImapClient(account: {
  email: string;
  password: string;
  host: string;
}) {
  const imap = new Imap({
    user: account.email,
    password: account.password,
    host: account.host,
    port: 993,
    tls: true,
    tlsOptions: {
      rejectUnauthorized: false
    },
    keepalive: {
      interval: 10000,
      idleInterval: 300000,
      forceNoop: true
    }
  });


  return imap;
}

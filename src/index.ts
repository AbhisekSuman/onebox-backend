import app from './app';
import { PORT } from './config/env';
import { startImapSync } from './imap/imapSync';
import { ensureEmailIndex } from './config/elastic';
import { ingestKnowledge } from './rag/ingest';

interface Account {
  email: string;
  password: string;
  host: string;
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

ingestKnowledge();

async function initialize() {

  await ensureEmailIndex();

  const accounts: Account[] = [
    {
      email: 'nayaksuman115@gmail.com',
      password: process.env.APP_PASSWORD1!,
      host: 'imap.gmail.com'
    },
    {
      email: 'abhiseknayak2003@gmail.com',
      password: process.env.APP_PASSWORD2!,
      host: 'imap.gmail.com'
    }
  ];


  accounts.forEach(account => {
    startImapSync(account);
  });

  console.log('🚀 Email Onebox Backend Started');

}

initialize();



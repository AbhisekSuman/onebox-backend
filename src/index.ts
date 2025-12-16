import app from './app';
import { PORT } from './config/env';
import { syncAccount } from './imap/syncService';

interface Account {
  email: string;
  password: string;
  host: string;
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// TEMP: IMAP ACCOUNTS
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

accounts.forEach(syncAccount);

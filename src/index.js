const app = require('./app');
const { PORT } = require('./config/env');

const { syncAccount } = require('./imap/syncService');

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// TEMP: IMAP ACCOUNTS
const accounts = [
  {
    email: 'nayaksuman115@gmail.com',
    password: process.env.APP_PASSWORD1,
    host: 'imap.gmail.com'
  },
  {
    email: 'abhiseknayak2003@gmail.com',
    password: process.env.APP_PASSWORD2,
    host: 'imap.gmail.com'
  }
];

accounts.forEach(syncAccount);

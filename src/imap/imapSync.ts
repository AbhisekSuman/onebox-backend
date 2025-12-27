import { createImapClient } from './imapClient';
import { simpleParser } from 'mailparser';
import { saveEmail } from '../services/emailStorage';
import { Box } from 'imap';

export function startImapSync(account: any) {
  let imap: import("imap");
  let reconnectTimer: NodeJS.Timeout | null = null;

  function connect() {
    console.log(`📨 Connecting IMAP: ${account.email}`);

    imap = createImapClient(account);

    imap.once('ready', onReady);
    imap.once('error', onError);
    imap.once('close', onClose);
    imap.once('end', onEnd);

    imap.connect();
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, 5000);
  }

  function onReady() {
    console.log(`✅ IMAP ready: ${account.email}`);
    openInbox();
  }

  function onError(err: any) {
    console.error(`❌ IMAP error (${account.email})`, err);
    scheduleReconnect();
  }

  function onClose() {
    console.warn(`⚠️ IMAP closed (${account.email})`);
    scheduleReconnect();
  }

  function onEnd() {
    console.warn(`⚠️ IMAP ended (${account.email})`);
    scheduleReconnect();
  }

  function openInbox() {
    imap.openBox('INBOX', false, (err, box) => {
      if (err) {
        console.error(err);
        return scheduleReconnect();
      }

      console.log(`📥 Inbox opened (${account.email})`);

      // Initial fetch
      fetchEmails(box);

      // Real-time listener (IDLE handled internally)
      imap.on('mail', onNewMail);
    });
  }



  function onNewMail() {
    console.log(`📩 New mail detected (${account.email})`);
    fetchEmails(undefined, 'NEW_MAIL');
  }


  function getSinceDate(): string {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toUTCString();
  }

  function fetchEmails(box?: Box | undefined, source: 'INITIAL_SYNC' | 'NEW_MAIL' = 'INITIAL_SYNC') {
    const sinceDate = getSinceDate();

    imap.search(['ALL', ['SINCE', sinceDate]], (err, results) => {
      if (err) {
        console.error('IMAP search error:', err);
        return;
      }

      if (!results || results.length === 0) return;

      const fetch = imap.fetch(results, {
        bodies: '',
        markSeen: false
      });

      fetch.on('message', msg => {
        msg.on('body', async stream => {
          const parsed = await simpleParser(stream);

          await saveEmail({
            account,
            folder: box?.name || 'INBOX',
            parsed,
            source
          });
        });
      });
    });
  }

  connect();
}

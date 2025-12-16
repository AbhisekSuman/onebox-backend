import { WebClient } from '@slack/web-api';

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

interface EmailDoc {
  account: string;
  folder: string;
  subject: string;
  from: string;
  to: string;
  date?: Date;
  body: string;
  category: string;
}

async function sendSlackNotification(email: EmailDoc) {
  await slack.chat.postMessage({
    channel: process.env.SLACK_CHANNEL!,
    text: `🔥 *Interested Email*\n*From:* ${email.from}\n*Subject:* ${email.subject}`
  });
}

export { sendSlackNotification };


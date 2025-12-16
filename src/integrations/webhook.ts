import axios from 'axios';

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

async function triggerWebhook(email: EmailDoc) {
  await axios.post(process.env.WEBHOOK_URL!, email);
}

export { triggerWebhook };

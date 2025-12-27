import elastic from '../config/elastic';
import { keywordCategorize } from '../ai/keywordCategorizer';
import { aiCategorize } from '../ai/aiCategorize';
import { sendSlackNotification } from '../integrations/slack';
import { triggerWebhook } from '../integrations/webhook';

export async function processEmail(
  docId: string,
  email: any,
  meta: { source: 'INITIAL_SYNC' | 'NEW_MAIL' }
) {
  let category: string;

  // 🔹 OLD emails → keyword-based categorization
  if (meta.source === 'INITIAL_SYNC') {
    category = keywordCategorize(email.subject, email.body);

    await elastic.update({
      index: 'emails',
      id: docId,
      doc: { category }
    });

    return; // ❌ NO alerts for old emails
  }

  // 🔹 NEW emails → AI categorization
  category = aiCategorize(email.subject, email.body);

  const existing = await elastic.get({
    index: 'emails',
    id: docId
  });

  const alreadyNotified = (existing as any)._source.categoryNotified;

  await elastic.update({
    index: 'emails',
    id: docId,
    doc: {
      category,
      categoryNotified: alreadyNotified || category === 'Interested'
    }
  });

  // ✅ Alerts ONLY for new + Interested
  if (category === 'Interested' && !alreadyNotified) {
    await sendSlackNotification(email);
    // await triggerWebhook(email);
  }
}

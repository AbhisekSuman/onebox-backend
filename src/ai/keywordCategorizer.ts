const RULES = {
  'Meeting Booked': [
    'meeting scheduled',
    'calendar invite',
    'call booked'
  ],
  'Interested': [
    'interested',
    'sounds good',
    'tell me more',
    'would like to know'
  ],
  'Not Interested': [
    'not interested',
    'no thanks',
    'decline'
  ],
  'Out of Office': [
    'out of office',
    'ooo',
    'on leave',
    'auto-reply'
  ],
  'Spam': [
    'unsubscribe',
    'free offer',
    'win money'
  ]
};

export function keywordCategorize(subject: string, body: string): string {
  const text = `${subject} ${body}`.toLowerCase();

  for (const [category, keywords] of Object.entries(RULES)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return category;
      }
    }
  }

  return 'Not Interested';
}

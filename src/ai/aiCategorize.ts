export function aiCategorize(subject: string, body: string): string {
  const text = `${subject} ${body}`.toLowerCase();

  if (
    text.includes('schedule') ||
    text.includes('calendar') ||
    text.includes('book a call')
  ) {
    return 'Meeting Booked';
  }

  if (
    text.includes('interested') ||
    text.includes('let’s talk') ||
    text.includes('sounds good')
  ) {
    return 'Interested';
  }

  if (text.includes('out of office') || text.includes('ooo')) {
    return 'Out of Office';
  }

  if (text.includes('unsubscribe') || text.includes('offer')) {
    return 'Spam';
  }

  return 'Not Interested';
}

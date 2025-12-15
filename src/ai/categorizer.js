function categorizeEmail(subject = '', body = '') {
  const text = `${subject} ${body}`.toLowerCase();

  if (text.includes('out of office') || text.includes('ooo')) {
    return 'Out of Office';
  }

  if (text.includes('meeting') || text.includes('schedule') || text.includes('calendar')) {
    return 'Meeting Booked';
  }

  if (text.includes('interested') || text.includes('let’s talk') || text.includes('sounds good')) {
    return 'Interested';
  }

  if (text.includes('not interested') || text.includes('no thanks')) {
    return 'Not Interested';
  }

  if (text.includes('unsubscribe') || text.includes('win money') || text.includes('free')) {
    return 'Spam';
  }

  return 'Not Interested'; // default
}

module.exports = { categorizeEmail };

const { WebClient } = require('@slack/web-api');

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

async function sendSlackNotification(email) {
  await slack.chat.postMessage({
    channel: process.env.SLACK_CHANNEL,
    text: `🔥 *Interested Email*\n*From:* ${email.from}\n*Subject:* ${email.subject}`
  });
}

module.exports = { sendSlackNotification };


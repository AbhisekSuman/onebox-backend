const axios = require('axios');

async function triggerWebhook(email) {
  await axios.post(process.env.WEBHOOK_URL, email);
}

module.exports = { triggerWebhook };

import 'dotenv/config';

export async function generateReply(
  emailText: string,
  rule: string
): Promise<string> {
  const prompt = `
You are a professional email assistant.

Context / Rule:
${rule} 

Incoming Email:
${emailText}

Write a concise, polite, and professional reply.
`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    "model": "allenai/olmo-3.1-32b-think:free",
    messages: [
      { role: 'system', content: 'You help write professional email replies.' },
      { role: 'user', content: prompt }
    ],
    "reasoning": { "enabled": true }
   })
});

  const data = await response.json() as { choices: Array<{ message: { content: string } }> };
  return data.choices[0].message.content.trim();
}

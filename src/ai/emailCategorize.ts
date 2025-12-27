import 'dotenv/config';

const CATEGORIES = [
  'Interested',
  'Meeting Booked',
  'Not Interested',
  'Spam',
  'Out of Office'
];

export async function categorizeEmail(subject: string, body: string): Promise<string> {
  const prompt = `
Classify the following email into ONE of these categories:
${CATEGORIES.join(', ')}

Email Subject: ${subject}
Email Body: ${body}

Return ONLY the category name.
`;

 async function callOpenRouter(body: any, retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (res.status !== 429) return res.json();

    console.warn("Rate limited. Retrying...");
    await new Promise(r => setTimeout(r, delay));
    delay *= 2;
  }

  throw new Error("OpenRouter rate limit exceeded after retries");
}

  const data = await callOpenRouter({
    model: "openai/gpt-oss-120b:free",
    messages: [
      { role: "system", content: "You categorize emails." },
      { role: "user", content: prompt }
    ]
  });

  console.log("OpenRouter response:", data);

  if (!data.choices?.length) {
    console.error("Error from OpenRouter:", data);
    return "Not Interested";
  }

  const category = data.choices[0].message.content.trim();
  return CATEGORIES.includes(category) ? category : "Not Interested";
}


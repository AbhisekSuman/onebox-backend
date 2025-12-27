import { Router } from "express";
import elastic from "../config/elastic";
import { generateRagReply } from "../ai/reply.generator";

const router = Router();

router.get("/:id/reply", async (req, res) => {
  try {
    const { id } = req.params;

    // 🔹 Use search instead of get (safer)
    const result = await elastic.search({
      index: "emails",
      query: {
        term: {
          _id: id
        }
      }
    });

    if (result.hits.hits.length === 0) {
      return res.status(404).json({
        error: "Email not found in Elasticsearch"
      });
    }

    const email = result.hits.hits[0]._source as { subject?: string; body?: string } | undefined;

    if (!email) {
      return res.status(404).json({
        error: "Email source missing in Elasticsearch hit"
      });
    }

    const emailText = `
Subject: ${email.subject}
Body: ${email.body}
`;

    const reply = generateRagReply(emailText);

    res.json({
      suggestedReply: reply
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate reply" });
  }
});

export default router;

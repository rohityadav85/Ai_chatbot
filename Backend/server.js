import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();
sd
const app = express();
app.use(cors());
app.use(express.json());

app.post("/ask", async (req, res) => {
  const { question } = req.body;

  // 1️⃣ Check API Key
  if (!process.env.OPENROUTER_API_KEY) {
    console.error("❌ Missing OPENROUTER_API_KEY in .env");
    return res.status(500).json({
      error: "OPENROUTER_API_KEY missing in .env file"
    });
  }

  console.log("📩 Incoming question:", question);

  try {
    const apiURL = "https://openrouter.ai/api/v1/chat/completions";
    const payload = {
      model: "openai/gpt-3.5-turbo",
      messages: [{ role: "user", content: question }]
    };

    console.log("🌐 API URL:", apiURL);
    console.log("📦 Request Body:", JSON.stringify(payload, null, 2));

    const response = await fetch(apiURL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const textResponse = await response.text();
    console.log("📜 Raw API Response:", textResponse);

    let data;
    try {
      data = JSON.parse(textResponse);
    } catch (parseError) {
      throw new Error("Failed to parse API response as JSON");
    }

    if (!data.choices || data.choices.length === 0) {
      throw new Error("No choices returned from OpenRouter");
    }

    res.json({ answer: data.choices[0].message.content });
  } catch (error) {
    console.error("❌ Backend Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

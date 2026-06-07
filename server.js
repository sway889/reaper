// server.js  —  npm i express cors openai  &&  node server.js
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json({ limit: "12mb" }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/api/scan", async (req, res) => {
  try {
    const { imageBase64 } = req.body; // data URL from the browser
    const r = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [{
        role: "user",
        content: [
          { type: "text", text:
`You are a strict forex/crypto chart verifier. Read ONLY what is visibly printed on this MT4/MT5 screenshot.
Rules:
- Detect the EXACT symbol text shown (e.g. XAUUSD, EURUSD, GBPJPY, BTCUSD). Never guess.
- Detect the EXACT timeframe shown (M1,M5,M15,M30,H1,H4,D1,W1). Never infer.
- Read the CURRENT price from the most recent candle aligned to the right price axis via OCR.
- Give confidence 0-100 for symbol, timeframe, price.
- If anything is blurry/cropped/hidden/unreadable, set that confidence below 98.
Return ONLY JSON:
{"symbol":"","timeframe":"","price":0,"symbolConf":0,"timeframeConf":0,"priceConf":0,"readable":true}` },
          { type: "image_url", image_url: { url: imageBase64 } }
        ]
      }]
    });
    res.json(JSON.parse(r.choices[0].message.content));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(8787, () => console.log("Reaper scan API on :8787"));
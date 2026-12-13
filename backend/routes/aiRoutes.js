import express from 'express';
const router = express.Router();

router.post('/voice-assistant', async (req, res) => {
  const { query, lang = 'bn' } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({
      reply:
        lang === 'bn'
          ? `"${query}" অনুযায়ী কাছাকাছি ভেরিফায়েড কাজ দেখানো হচ্ছে।`
          : lang === 'hi'
          ? `"${query}" के अनुसार नज़दीकी काम दिखाए जा रहे हैं।`
          : `Showing verified jobs matching "${query}".`
    });
  }

  try {
    const prompt = `You are Rojgar Mitra AI helping an Indian worker in ${lang === 'bn' ? 'Bengali' : lang === 'hi' ? 'Hindi' : 'English'}. User said: "${query}". Reply in 1 short, encouraging sentence.`;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Matching jobs found below.';
    res.json({ reply });
  } catch {
    res.json({ reply: 'Matching jobs found below.' });
  }
});

export default router;
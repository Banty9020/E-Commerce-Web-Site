const db = require('./db');
const express = require('express');
const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static('public'));


app.get('/packages', (req, res) => {
  db.all("SELECT * FROM packages", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


const API_KEY = process.env.OPENAI_API_KEY;

app.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  // Manual response for travel packages
  if (message.toLowerCase().includes('package')) {
    return res.json({
      reply: `Here are 3 trip packages from Mumbai:<br><br>
1. <b>Manali 5N/6D</b> – ₹12,999<br>
2. <b>Goa 3N/4D</b> – ₹9,499<br>
3. <b>Kashmir 6N/7D</b> – ₹16,999<br><br>
Reply with a number to know more.`
    });
  }

  const messages = [
    { role: "system", content: "You are an expert travel agent based in Mumbai, India. Use chat history to guide customers to the best travel options." },
    ...history,
    { role: "user", content: message }
  ];

  try {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: "gpt-3.5-turbo",
      messages: messages
    }, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const reply = response.data.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    console.error("OpenAI API Error:", error.response?.data || error.message);
    res.status(500).send({ error: "Failed to get response from AI" });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});



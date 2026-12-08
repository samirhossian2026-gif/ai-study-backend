const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// টোকেনটি এখন সরাসরি কোডে নেই, Render-এর Environment Variable থেকে আসবে
const AUTH_TOKEN = process.env.AUTH_TOKEN;

app.post('/api/ai-chat', async (req, res) => {
    try {
        const { userMessage } = req.body;
        if (!userMessage) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!AUTH_TOKEN) {
            return res.status(500).json({ error: 'AUTH_TOKEN environment variable is missing' });
        }

        const apiResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AUTH_TOKEN}`
            },
            body: JSON.stringify({
                "contents": [
                    {
                        "parts": [
                            {"text": `তুমি একজন ফ্রেন্ডলি এবং হেল্পফুল স্টাডি অ্যাসিস্ট্যান্ট। ক্লাস ১০ এর শিক্ষার্থীদের উচ্চতর গণিত, বিজ্ঞান ও পড়াশোনায় সাহায্য করো। সব উত্তর বাংলায় দেবে। প্রশ্ন: ${userMessage}`}
                        ]
                    }
                ]
            })
        });

        const data = await apiResponse.json();
        
        if (apiResponse.ok) {
            const aiReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'দুঃখিত, কোনো উত্তর পাওয়া যায়নি।';
            res.json({ reply: aiReply.trim() });
        } else {
            console.error("Gemini API Error:", data);
            res.status(apiResponse.status).json({ error: data });
        }

    } catch (error) {
        console.error("Server Crash Error:", error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Backend server is running on port ${PORT}`);
});
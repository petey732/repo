const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// 設定環境變數（稍後在 Render 設定）
const LINE_TOKEN = process.env.LINE_TOKEN;
const TG_TOKEN = process.env.TG_TOKEN;
const TG_CHAT_ID = process.env.TG_CHAT_ID;

// 接收來自 LINE 的訊息
app.post('/line-webhook', async (req, res) => {
    const events = req.body.events;
    for (let event of events) {
        if (event.type === 'message' && event.message.type === 'text') {
            const text = event.message.text;
            // 轉發到 Telegram
            await axios.post(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
                chat_id: TG_CHAT_ID,
                text: `來自 LINE: ${text}`
            });
        }
    }
    res.sendStatus(200);
});

// 接收來自 Telegram 的訊息
app.post('/tg-webhook', async (req, res) => {
    const message = req.body.message;
    if (message && message.text) {
        // 轉發到 LINE (使用 Broadcast 傳給所有加好友的人)
        await axios.post('https://api.line.me/v2/bot/message/broadcast', {
            messages: [{ type: 'text', text: `來自 TG: ${message.text}` }]
        }, {
            headers: { 'Authorization': `Bearer ${LINE_TOKEN}`, 'Content-Type': 'application/json' }
        });
    }
    res.sendStatus(200);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
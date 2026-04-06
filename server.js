const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(express.json({ limit: '10mb' }));

// ── CORS — only allow requests from your Netlify domain ──
// Update ALLOWED_ORIGINS in your environment variables to match your actual domain
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['*']; // Falls back to allow all during local development

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. same-origin, mobile apps)
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
}));

// ── Rate limiting — max 30 requests per IP per hour ──
const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests — please try again in an hour.' }
});
app.use('/api/', limiter);

// ── Anthropic client — key is stored securely as an environment variable ──
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Health check ──
app.get('/', (req, res) => res.json({ status: 'Pocket Sommelier API running' }));

// ── Main proxy endpoint ──
app.post('/api/chat', async (req, res) => {
    try {
        const { messages, max_tokens = 500 } = req.body;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ error: 'Invalid request: messages array required' });
        }

        // Basic content length guard
        const totalLength = JSON.stringify(messages).length;
        if (totalLength > 50000) {
            return res.status(400).json({ error: 'Request too large' });
        }

        const response = await anthropic.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: Math.min(max_tokens, 2000), // Cap at 2000 for safety
            messages,
        });

        res.json(response);
    } catch (err) {
        console.error('Anthropic API error:', err.message);
        res.status(500).json({ error: 'Something went wrong — please try again.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✓ Pocket Sommelier backend running on port ${PORT}`));

import express from 'express';
import { processAiChat } from '../services/aiChatService.js';
import config from '../config/config.js';

const router = express.Router();

// GET /api/chat/status
router.get('/status', (req, res) => {
  const isGeminiConfigured = Boolean(process.env.GEMINI_API_KEY || config.geminiApiKey);
  res.json({
    success: true,
    status: 'ONLINE',
    aiEngine: isGeminiConfigured ? 'Google Gemini 1.5 Flash Generative AI' : 'Sri Natchiyar Semantic AI Engine',
    isGeminiConfigured
  });
});

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message, history, cartInfo } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message parameter is required'
      });
    }

    const aiResult = await processAiChat({
      message: message.trim(),
      history: Array.isArray(history) ? history : [],
      cartInfo: cartInfo || {}
    });

    res.json(aiResult);
  } catch (err) {
    console.error('[Chat API Error]:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to process chat message',
      error: err.message
    });
  }
});

export default router;

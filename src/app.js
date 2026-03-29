// Express Application Setup
// ES Module configuration

import express from 'express';
import { sendEmail } from './services/emailProducer.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Message Queue Email Service API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      sendEmail: 'POST /api/send-email',
      health: 'GET /health',
    },
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Send email endpoint
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, body, text } = req.body;

    // Validation
    if (!to || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: to, subject, body',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format for "to" field',
      });
    }

    const emailData = { to, subject, body, text };
    const sent = await sendEmail(emailData);

    if (sent) {
      res.status(202).json({
        success: true,
        message: 'Email queued successfully',
        data: emailData,
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to queue email',
      });
    }
  } catch (error) {
    console.error('Error in /api/send-email:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Application error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message,
  });
});

export default app;

// Server Entry Point
// Menjalankan Express server dengan producer dan consumer

import app from './app.js';
import { connectProducer } from './services/emailProducer.js';
import { connectConsumer, startConsuming, initializeEmailService, defaultEmailProcessor } from './services/emailConsumer.js';
import { validateEmailConfig } from './config/email.js';

const PORT = process.env.PORT || 3000;

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received, shutting down gracefully...`);
  
  try {
    // Close server
    server.close(() => {
      console.log('HTTP server closed');
    });

    // Close producer and consumer
    console.log('Closing connections...');
    // Note: close functions handle connection cleanup
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  try {
    // Validate email config first
    console.log('🔍 Validating email configuration...');
    if (!validateEmailConfig()) {
      throw new Error('Email configuration validation failed');
    }

    // Initialize email service
    console.log('📧 Initializing email service with Nodemailer...');
    await initializeEmailService();

    // Connect producer
    console.log('📤 Connecting producer...');
    await connectProducer();

    // Connect consumer
    console.log('📥 Connecting consumer...');
    await connectConsumer();

    // Start consuming messages
    await startConsuming(defaultEmailProcessor);

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════╗
║   Message Queue Email Service Running      ║
╠════════════════════════════════════════════╣
║ Server: http://localhost:${PORT}
║ Environment: ${process.env.NODE_ENV || 'development'}
║ RabbitMQ: ${process.env.RABBITMQ_URL || 'amqp://localhost'}
║ Email: Gmail SMTP
╚════════════════════════════════════════════╝
      `);
    });

    // Handle signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Error handler
    server.on('error', (error) => {
      console.error('Server error:', error);
    });

    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

let server;
(async () => {
  server = await startServer();
})();

export default app;

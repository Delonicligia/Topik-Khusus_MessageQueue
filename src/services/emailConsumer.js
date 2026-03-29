// Email Consumer Service
// Mengkonsumsi pesan email dari message queue dan mengirim menggunakan Nodemailer

import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import { getConnectionUrl, queueConfig } from '../config/rabbitmq.js';
import { emailConfig, validateEmailConfig } from '../config/email.js';

let channel = null;
let transporter = null;

// Initialize Email Transporter
export const initializeEmailService = async () => {
  try {
    if (!validateEmailConfig()) {
      throw new Error('Email configuration is invalid. Check MAIL_USER and MAIL_PASS in .env');
    }

    transporter = nodemailer.createTransport(emailConfig);

    // Test connection
    await transporter.verify();
    console.log('✅ Email service initialized successfully');
    console.log(`   From: ${emailConfig.auth.user}`);
    return transporter;
  } catch (error) {
    console.error('❌ Email service initialization failed:', error.message);
    throw error;
  }
};

export const connectConsumer = async () => {
  try {
    const connection = await amqp.connect(getConnectionUrl());

    connection.on('error', (err) => {
      console.error('RabbitMQ Connection Error:', err);
      setTimeout(connectConsumer, 5000); // Reconnect after 5 seconds
    });

    connection.on('close', () => {
      console.log('RabbitMQ Connection Closed');
      setTimeout(connectConsumer, 5000);
    });

    channel = await connection.createChannel();

    // Set prefetch count
    await channel.prefetch(queueConfig.prefetch);

    // Assert queue
    await channel.assertQueue(queueConfig.emailQueue, {
      durable: queueConfig.durable,
    });

    console.log('✅ Consumer connected and ready to consume messages');
    return channel;
  } catch (error) {
    console.error('❌ Consumer connection error:', error);
    setTimeout(connectConsumer, 5000);
  }
};

export const startConsuming = async (processEmailFunction) => {
  try {
    if (!channel) {
      console.error('Channel not connected');
      return;
    }

    await channel.consume(queueConfig.emailQueue, async (msg) => {
      if (msg) {
        try {
          const emailData = JSON.parse(msg.content.toString());
          console.log('\n📨 Processing email message:');
          console.log(`   To: ${emailData.to}`);
          console.log(`   Subject: ${emailData.subject}`);

          // Process email
          const result = await processEmailFunction(emailData);

          if (result.success) {
            // Acknowledge message
            channel.ack(msg);
            console.log('✅ Message acknowledged and email sent successfully\n');
          } else {
            // NACK message untuk di-requeue jika gagal
            channel.nack(msg, false, true);
            console.log('⚠️  Message nacked and requeued\n');
          }
        } catch (error) {
          console.error('❌ Error processing message:', error.message);
          // NACK message untuk di-requeue
          channel.nack(msg, false, true);
        }
      }
    }, { noAck: false });

    console.log('🎧 Consumer started, waiting for messages...\n');
  } catch (error) {
    console.error('Error starting consumer:', error);
  }
};

export const closeConsumer = async () => {
  try {
    if (channel) {
      await channel.close();
    }
    console.log('Consumer channel closed');
  } catch (error) {
    console.error('Error closing consumer:', error);
  }
};

// Real email processor menggunakan Nodemailer
export const sendEmailWithNodemailer = async (emailData) => {
  try {
    if (!transporter) {
      throw new Error('Email transporter not initialized');
    }

    const mailOptions = {
      from: emailConfig.auth.user,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.body, // Support HTML email
      text: emailData.text || 'Check HTML version',
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`   ✉️  Message ID: ${info.messageId}`);
    console.log(`   📤 Response: ${info.response}`);

    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error(`   ❌ Failed to send email: ${error.message}`);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Export default processor
export const defaultEmailProcessor = sendEmailWithNodemailer;

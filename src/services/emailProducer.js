// Email Producer Service
// Mengirim pesan email ke message queue

import amqp from 'amqplib';
import { getConnectionUrl, queueConfig, exchangeConfig } from '../config/rabbitmq.js';

let channel = null;

export const connectProducer = async () => {
  try {
    const connection = await amqp.connect(getConnectionUrl());
    
    connection.on('error', (err) => {
      console.error('RabbitMQ Connection Error:', err);
      setTimeout(connectProducer, 5000); // Reconnect after 5 seconds
    });

    connection.on('close', () => {
      console.log('RabbitMQ Connection Closed');
      setTimeout(connectProducer, 5000);
    });

    channel = await connection.createChannel();

    // Assert exchange dan queue
    await channel.assertExchange(exchangeConfig.emailExchange, exchangeConfig.type, {
      durable: exchangeConfig.durable,
    });

    await channel.assertQueue(queueConfig.emailQueue, {
      durable: queueConfig.durable,
    });

    // Bind queue ke exchange
    await channel.bindQueue(
      queueConfig.emailQueue,
      exchangeConfig.emailExchange,
      queueConfig.emailQueue
    );

    console.log('✅ Producer connected and configured');
    return channel;
  } catch (error) {
    console.error('❌ Producer connection error:', error.message);
    setTimeout(connectProducer, 5000);
  }
};

export const sendEmail = async (emailData) => {
  try {
    if (!channel) {
      console.error('Channel not connected');
      return false;
    }

    const message = {
      to: emailData.to,
      subject: emailData.subject,
      body: emailData.body,
      text: emailData.text,
      timestamp: new Date().toISOString(),
    };

    const messageBuffer = Buffer.from(JSON.stringify(message));

    const sent = channel.publish(
      exchangeConfig.emailExchange,
      queueConfig.emailQueue,
      messageBuffer,
      { persistent: true }
    );

    if (sent) {
      console.log(`📬 Email message queued:`, {
        to: message.to,
        subject: message.subject,
        timestamp: message.timestamp,
      });
    } else {
      console.warn('Failed to send message to queue');
    }

    return sent;
  } catch (error) {
    console.error('Error sending email to queue:', error.message);
    return false;
  }
};

export const closeProducer = async () => {
  try {
    if (channel) {
      await channel.close();
    }
    console.log('Producer channel closed');
  } catch (error) {
    console.error('Error closing producer:', error);
  }
};

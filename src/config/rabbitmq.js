// RabbitMQ Configuration
// ES Module configuration for message queue

export const getConnectionUrl = () => {
  return process.env.RABBITMQ_URL || 'amqp://localhost';
};

export const queueConfig = {
  emailQueue: 'email_queue',
  durable: true,
  noAck: false,
  prefetch: 1,
};

export const exchangeConfig = {
  emailExchange: 'email_exchange',
  type: 'direct',
  durable: true,
};

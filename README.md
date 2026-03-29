# Message Queue Email Service

Aplikasi Node.js yang mengimplementasikan message queue menggunakan RabbitMQ untuk sistem pengiriman email asinkron.

## 🎯 Fitur

- ✅ **Producer**: API REST untuk mengirim email ke message queue
- ✅ **Consumer**: Service untuk mengkonsumsi dan memproses pesan email
- ✅ **ES Modules**: Implementasi modern menggunakan ES6 modules
- ✅ **Error Handling**: Penanganan error dan reconnect otomatis
- ✅ **Graceful Shutdown**: Shutdown yang aman dan tertib
- ✅ **Persistent Messages**: Pesan di-persist di RabbitMQ untuk reliability

## 📋 Prerequisites

- Node.js >= 16.0
- RabbitMQ server berjalan (default: localhost:5672)
- npm atau yarn

## 🚀 Instalasi

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
```bash
cp .env.example .env
```

### 3. Konfigurasi RabbitMQ (opsional)
Edit `.env` untuk mengubah konfigurasi RabbitMQ:
```env
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=guest
RABBITMQ_PASSWORD=guest
```

## 📦 Struktur Folder

```
.
├── src/
│   ├── config/
│   │   └── rabbitmq.js          # Konfigurasi RabbitMQ
│   ├── services/
│   │   ├── emailProducer.js     # Producer service
│   │   └── emailConsumer.js     # Consumer service
│   ├── app.js                    # Express app setup
│   └── server.js                 # Entry point
├── package.json
├── .env.example
└── README.md
```

## 🏃 Menjalankan Aplikasi

### Development Mode (dengan auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## 📡 API Endpoints

### 1. Send Email
- **Method**: POST
- **URL**: `http://localhost:3000/api/send-email`
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "to": "user@example.com",
  "subject": "Hello!",
  "body": "This is a test email"
}
```

**Response** (202 Accepted):
```json
{
  "success": true,
  "message": "Email queued successfully",
  "data": {
    "to": "user@example.com",
    "subject": "Hello!",
    "body": "This is a test email"
  }
}
```

### 2. Health Check
- **Method**: GET
- **URL**: `http://localhost:3000/health`

**Response**:
```json
{
  "status": "OK",
  "timestamp": "2024-03-28T10:00:00.000Z"
}
```

### 3. Home
- **Method**: GET
- **URL**: `http://localhost:3000`

**Response**:
```json
{
  "message": "Message Queue Email Service API",
  "version": "1.0.0",
  "status": "running"
}
```

## 🔄 Cara Kerja

### Producer (emailProducer.js)
1. Menerima request email dari API
2. Connect ke RabbitMQ
3. Publish pesan ke exchange `email_exchange`
4. Pesan di-route ke queue `email_queue`
5. Mengembalikan response 202 Accepted

### Consumer (emailConsumer.js)
1. Connect ke RabbitMQ
2. Mendengarkan pesan dari `email_queue`
3. Mengkonsumsi dan memproses pesan
4. Memanggil `defaultEmailProcessor` untuk simulasi pengiriman
5. Acknowledge pesan jika sukses
6. NACK dan requeue jika error

## 🧪 Testing dengan Postman

1. Buat request POST ke `http://localhost:3000/api/send-email`
2. Set header `Content-Type: application/json`
3. Gunakan body dari contoh di atas
4. Kirim request
5. Lihat di console bahwa pesan di-consume dan diproses

Lihat `API_EXAMPLES.md` untuk contoh lengkap.

## 🛠️ Konfigurasi

### Queue Configuration
File: `src/config/rabbitmq.js`

```javascript
export const queueConfig = {
  emailQueue: 'email_queue',      // Nama queue
  durable: true,                  // Queue persistent
  noAck: false,                   // Manual acknowledge
  prefetch: 1,                    // Consume 1 message at a time
};
```

### Exchange Configuration
```javascript
export const exchangeConfig = {
  emailExchange: 'email_exchange', // Nama exchange
  type: 'direct',                 // Tipe exchange
  durable: true,                  // Exchange persistent
};
```

## 🔐 Error Handling

- **Connection Error**: Automatic reconnect setiap 5 detik
- **Message Processing Error**: NACK dan requeue pesan
- **Validation Error**: Validasi email format pada API

## 📝 Logging

Aplikasi menampilkan log untuk:
- Connection status
- Consumer status
- Message processing
- Errors dan warnings
- Graceful shutdown

## 🚪 Graceful Shutdown

Aplikasi menangani SIGTERM dan SIGINT untuk shutdown yang aman:
- Menutup HTTP server
- Menutup channel RabbitMQ
- Exit dengan clean state

## 📦 Dependencies

- **express**: Web framework
- **amqplib**: RabbitMQ client library
- **dotenv**: Environment configuration (untuk development)

## 🤝 Integrasi Email Service

Untuk integrasi dengan service email real (seperti Gmail, SendGrid):

1. Install nodemailer: `npm install nodemailer`
2. Update `emailConsumer.js` - modifikasi `defaultEmailProcessor`:

```javascript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const defaultEmailProcessor = async (emailData) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: emailData.to,
    subject: emailData.subject,
    text: emailData.body,
  };

  await transporter.sendMail(mailOptions);
};
```

## 📚 Resources

- [RabbitMQ Official](https://www.rabbitmq.com/)
- [amqplib Documentation](https://github.com/squaremo/amqp.node)
- [Express Documentation](https://expressjs.com/)
- [ES Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

## 📄 Lisensi

MIT

---

**Created**: March 2024
**Version**: 1.0.0

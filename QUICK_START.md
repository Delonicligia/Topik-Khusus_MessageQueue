# Quick Start Guide - Real Email Implementation

## 🚀 Implementasi Selesai!

Sekarang aplikasi Anda sudah memiliki fitur:
- ✅ **RabbitMQ** - Message Queue (amqplib)
- ✅ **Nodemailer** - Real Email Sender (Gmail SMTP)
- ✅ **ES Modules** - Modern JavaScript

## 📋 Setup Langkah Demi Langkah

### 1. Install Dependencies
```bash
npm install
```

### 2. Buat File .env
Salin dari template:
```bash
cp .env.example .env
```

### 3. Edit .env dengan Konfigurasi Gmail Anda

**Minimal configuration:**
```env
PORT=3000
NODE_ENV=development
RABBITMQ_URL=amqp://localhost
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your@gmail.com
MAIL_PASS=your_app_password
```

### 4. Setup Gmail App Password

**Penting: Jangan gunakan password akun biasa. Gunakan App Password**

Langkah-langkah:
1. Buka https://myaccount.google.com/apppasswords
2. Pilih "Mail" dan "Windows Computer" (atau device Anda)
3. Google akan generate password khusus
4. Copy password dan paste ke `MAIL_PASS` di `.env`

Contoh hasil:
```env
MAIL_USER=myemail@gmail.com
MAIL_PASS=abcd efgh ijkl mnop  # (Ada spasi, tapi OK)
```

### 5. Jalankan RabbitMQ

**Opsi A: Docker (Recommended)**
```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

**Opsi B: Windows Service**
- Download dari https://www.rabbitmq.com/install-windows.html
- Install dan jalankan service

**Opsi C: Dari Source**
- Download Erlang dan RabbitMQ
- Setup manual

### 6. Jalankan Aplikasi

**Development (dengan auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Output yang diharapkan:
```
🔍 Validating email configuration...
✅ Email service initialized successfully
   From: your@gmail.com
📤 Connecting producer...
✅ Producer connected and configured
📥 Connecting consumer...
✅ Consumer connected and ready to consume messages
🎧 Consumer started, waiting for messages...

╔════════════════════════════════════════════╗
║   Message Queue Email Service Running      ║
╠════════════════════════════════════════════╣
║ Server: http://localhost:3000
║ Environment: development
║ RabbitMQ: amqp://localhost
║ Email: Gmail SMTP
╚════════════════════════════════════════════╝
```

## 📧 Testing Email

### Test 1: Kirim Email via API

**Menggunakan cURL:**
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@gmail.com",
    "subject": "Hello from Message Queue!",
    "body": "<h1>Welcome!</h1><p>This email was sent via RabbitMQ message queue.</p>"
  }'
```

**Menggunakan Postman:**
1. Create new POST request
2. URL: `http://localhost:3000/api/send-email`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "to": "recipient@gmail.com",
  "subject": "Hello from Message Queue!",
  "body": "<h1>Welcome!</h1><p>This email was sent via RabbitMQ message queue.</p>",
  "text": "Welcome! This email was sent via RabbitMQ message queue."
}
```

### Expected Response:

**Success (202 Accepted):**
```json
{
  "success": true,
  "message": "Email queued successfully",
  "data": {
    "to": "recipient@gmail.com",
    "subject": "Hello from Message Queue!",
    "body": "<h1>Welcome!</h1><p>This email was sent via RabbitMQ message queue.</p>",
    "text": "Welcome! This email was sent via RabbitMQ message queue."
  }
}
```

### Console Output:
```
📬 Email message queued: {
  to: 'recipient@gmail.com',
  subject: 'Hello from Message Queue!',
  timestamp: '2024-03-28T10:00:00.000Z'
}

📨 Processing email message:
   To: recipient@gmail.com
   Subject: Hello from Message Queue!
   ✉️  Message ID: <xxxx@google.com>
   📤 Response: 250 2.0.0 OK
✅ Message acknowledged and email sent successfully
```

## 🔍 Troubleshooting

### Error: "Email configuration is invalid"
- Periksa MAIL_USER dan MAIL_PASS di `.env`
- Pastikan format benar tanpa tanda petik

### Error: "ECONNREFUSED rabbitmq"
- Pastikan RabbitMQ running di localhost:5672
- Cek dengan: `telnet localhost 5672`

### Gmail SMTP Error: "421 Service not available"
- Gunakan App Password, bukan password akun biasa
- Restart aplikasi setelah update credentials

### Email tidak diterima
- Cek folder Spam/Junk
- Verifikasi email penerima benar
- Lihat console untuk error message

## 📊 File Structure

```
src/
├── config/
│   ├── rabbitmq.js          # RabbitMQ config sederhana
│   └── email.js             # Email SMTP config
├── services/
│   ├── emailProducer.js     # Queue producer + validation
│   └── emailConsumer.js     # Queue consumer + Nodemailer
├── app.js                    # Express app
└── server.js                 # Server entry point
.env                          # Configuration (jangan commit!)
.env.example                  # Template config
.env.sample                   # Contoh minimal setup
```

## 🛠️ Konfigurasi Yang Dapat Diubah

### RabbitMQ URL Format:
```
amqp://username:password@hostname:port/vhost
amqp://localhost                  # Default (guest/guest)
amqp://user:pass@rabbitmq:5672    # Custom auth
amqp://user:pass@85.10.200.1      # Remote server
```

### Gmail Setup:
- Host: `smtp.gmail.com`
- Port: `587` (TLS) atau `465` (SSL)
- Selalu gunakan App Password dari https://myaccount.google.com/apppasswords

## 📚 API Endpoints

### POST /api/send-email
Kirim email (akan di-queue)
- Status: 202 Accepted
- Body: `{ to, subject, body, text? }`

### GET /health
Check aplikasi status
- Status: 200 OK
- Response: `{ status, timestamp }`

### GET /
Info aplikasi
- Status: 200 OK
- Response: Info dan endpoints

## 🚨 Important Notes

1. **Jangan commit `.env`** - Sudah di `.gitignore`
2. **Use App Password untuk Gmail** - Password akun tidak work
3. **Email bisa delay** - Bergantung RabbitMQ processing
4. **Producer & Consumer berjalan sama-sama** - Di satu server
5. **Graceful shutdown** - Press Ctrl+C untuk exit safe

## 📞 Support

Untuk masalah:
1. Cek log di console
2. Verifikasi .env configuration
3. Pastikan Gmail App Password benar
4. Pastikan RabbitMQ running

---

**Version**: 1.0.0 (Real Implementation with Nodemailer)
**Last Updated**: March 28, 2024

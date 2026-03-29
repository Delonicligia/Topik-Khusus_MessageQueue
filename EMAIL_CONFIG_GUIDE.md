# Email Configuration Guide

Template lengkap konfigurasi email dan RabbitMQ telah tersedia di `.env.example`.

## 📋 Struktur Konfigurasi

### 1. Server Configuration
```env
PORT=3000                    # Port aplikasi
NODE_ENV=development        # Environment: development/production
```

### 2. RabbitMQ Configuration
```env
RABBITMQ_PROTOCOL=amqp
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=guest
RABBITMQ_PASSWORD=guest
RABBITMQ_VHOST=/

RABBITMQ_QUEUE_NAME=email_queue
RABBITMQ_EXCHANGE_NAME=email_exchange
RABBITMQ_ROUTING_KEY=email_queue
RABBITMQ_PREFETCH=1
```

### 3. Email Service Configuration

Pilih salah satu email service yang ingin digunakan:

#### 🔵 Option 1: Gmail SMTP

**Setup:**
1. Buka https://myaccount.google.com/apppasswords
2. Login dengan akun Gmail Anda
3. Generate App Password
4. Copy App Password

**Konfigurasi .env:**
```env
EMAIL_SERVICE=gmail
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password
GMAIL_FROM_NAME=No Reply
GMAIL_FROM_EMAIL=noreply@yourdomain.com
```

#### 🟢 Option 2: SendGrid

**Setup:**
1. Daftar di https://sendgrid.com
2. Generate API Key
3. Copy API Key

**Konfigurasi .env:**
```env
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME=No Reply
```

#### 🟠 Option 3: Mailgun

**Setup:**
1. Daftar di https://www.mailgun.com
2. Verifikasi domain Anda
3. Copy API Key dan Domain

**Konfigurasi .env:**
```env
EMAIL_SERVICE=mailgun
MAILGUN_API_KEY=key-xxxxxxxxxxxx
MAILGUN_DOMAIN=mg.yourdomain.com
MAILGUN_FROM_EMAIL=noreply@yourdomain.com
MAILGUN_FROM_NAME=No Reply
```

#### 🟡 Option 4: Custom SMTP Server

Gunakan untuk email server kustom (Postfix, Exim, dll)

**Konfigurasi .env:**
```env
EMAIL_SERVICE=custom
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false           # true untuk port 465
SMTP_USER=smtp-username
SMTP_PASSWORD=smtp-password
SMTP_FROM_EMAIL=noreply@yourdomain.com
SMTP_FROM_NAME=No Reply
```

### 4. General Email Config
```env
EMAIL_RETRY_ATTEMPTS=3      # Jumlah retry jika gagal
EMAIL_RETRY_DELAY=5000      # Delay antar retry (ms)
EMAIL_TEMPLATES_DIR=./src/templates

DEFAULT_EMAIL_SUBJECT=Welcome to Our Service
DEFAULT_EMAIL_FROM=support@yourdomain.com
DEFAULT_REPLY_TO=support@yourdomain.com
```

## 🚀 Implementasi

File konfigurasi email tersedia di: `src/config/email.js`

**Gunakan:**
```javascript
import { getEmailConfig, validateEmailConfig } from './config/email.js';

// Validasi konfigurasi
validat konfig = validateEmailConfig();

// Get konfigurasi yang dipilih
const config = getEmailConfig();
```

## 📧 Contoh Implementasi dengan Nodemailer

**1. Install nodemailer:**
```bash
npm install nodemailer
```

**2. Update `src/services/emailConsumer.js`:**
```javascript
import nodemailer from 'nodemailer';
import { getEmailConfig, validateEmailConfig } from '../config/email.js';

let transporter;

export const initializeEmailService = async () => {
  const config = getEmailConfig();
  
  if (process.env.EMAIL_SERVICE === 'sendgrid') {
    // SendGrid implementation
    transporter = nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: config.apiKey,
      },
    });
  } else {
    // Gmail, Custom SMTP, etc
    transporter = nodemailer.createTransport(config);
  }
};

export const defaultEmailProcessor = async (emailData) => {
  try {
    const result = await transporter.sendMail({
      from: `${config.from.name} <${config.from.email}>`,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.body,
    });
    
    console.log('Email sent:', result.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
};
```

**3. Update `server.js` untuk initialize email service:**
```javascript
import { initializeEmailService } from './services/emailConsumer.js';

const startServer = async () => {
  // Validate email config
  validateEmailConfig();
  
  // Initialize email service
  await initializeEmailService();
  
  // ... rest of startup code
};
```

## ✅ Checklist Setup

- [ ] Copy `.env.example` ke `.env`
- [ ] Pilih email service yang ingin digunakan
- [ ] Setup akun di email service provider (jika diperlukan)
- [ ] Copy credentials ke `.env`
- [ ] Install nodemailer: `npm install nodemailer`
- [ ] Update `emailConsumer.js` dengan implementasi Anda
- [ ] Test dengan mengirim email via API

## 🧪 Test Email

Gunakan Postman atau cURL:

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@example.com",
    "subject": "Test Email",
    "body": "<h1>Hello!</h1><p>This is a test email</p>"
  }'
```

## 🔒 Security Notes

- **Jangan push `.env` ke Git** - gunakan `.env.example` sebagai template
- **Jangan hardcode credentials** - selalu gunakan environment variables
- **App Passwords**: Untuk Gmail, gunakan App Password bukan password akun
- **API Keys**: Simpan di environment variables, bukan di source code

## 📚 Resources

- [Nodemailer Documentation](https://nodemailer.com/)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [SendGrid SMTP Setup](https://docs.sendgrid.com/for-developers/sending-email/integrating-with-the-smtp-api)
- [Mailgun Documentation](https://documentation.mailgun.com/)

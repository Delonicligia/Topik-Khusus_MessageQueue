# 🚀 TESTING QUICK START

## ⚡ Setup Cepat (5 menit)

### Terminal 1: Start Application
```bash
npm run dev
```

Tunggu sampai muncul:
```
✅ Email service initialized successfully
✅ Producer connected and configured
✅ Consumer connected and ready to consume messages
🎧 Consumer started, waiting for messages...
```

### Terminal 2: Start Testing

## 📧 Test Email Kirim

**COPY & PASTE Command berikut:**

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "delonicligia@gmail.com",
    "subject": "Test Email dari RabbitMQ",
    "body": "<h1>Hello!</h1><p>Ini adalah test email nyata menggunakan RabbitMQ + Nodemailer.</p><p>Timestamps: '$(date)'</p>"
  }'
```

**Expected Result (202 Accepted):**
```json
{
  "success": true,
  "message": "Email queued successfully",
  "data": {
    "to": "delonicligia@gmail.com",
    "subject": "Test Email dari RabbitMQ",
    "body": "<h1>Hello!</h1><p>Ini adalah test email nyata menggunakan RabbitMQ + Nodemailer.</p>..."
  }
}
```

**Console Output (Terminal 1):**
```
📬 Email message queued: {
  to: 'delonicligia@gmail.com',
  subject: 'Test Email dari RabbitMQ',
  timestamp: '2024-03-28T10:00:00.000Z'
}

📨 Processing email message:
   To: delonicligia@gmail.com
   Subject: Test Email dari RabbitMQ
   ✉️  Message ID: <abc123@gmail.com>
   📤 Response: 250 2.0.0 OK
✅ Message acknowledged and email sent successfully
```

---

## 🧪 Testing Endpoints

### 1. Health Check
```bash
curl http://localhost:3000/health
```
Expected: `{"status":"OK","timestamp":"..."}`

### 2. Home Info
```bash
curl http://localhost:3000/
```

### 3. Send Email (UTAMA)
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"to":"delonicligia@gmail.com","subject":"Test","body":"<h1>Test</h1>"}'
```

---

## ✅ Success Indicators

Setelah kirim email, cek:

- [ ] Aplikasi **tidak error**
- [ ] Status response **202 Accepted**
- [ ] Console menampilkan "✅ Message acknowledged"
- [ ] Email **masuk inbox** (tunggu ~5-10 detik)
- [ ] Email dari: **delonicligia@gmail.com**
- [ ] Email subject: **Test Email dari RabbitMQ**

---

## ❌ Troubleshooting Cepat

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` port 5672 | Start RabbitMQ: `docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management` |
| `Email not received` | Cek folder Spam, verifikasi email address |
| `MAIL_PASS error` | Generate ulang di https://myaccount.google.com/apppasswords |
| `Cannot find module` | Run `npm install` |
| `Port 3000 already in use` | Change PORT di .env atau kill process |

---

## 📊 Test Scenarios

### Scenario 1: Basic Email
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"to":"delonicligia@gmail.com","subject":"Basic Test","body":"<p>Hello World</p>"}'
```

### Scenario 2: HTML Email
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to":"delonicligia@gmail.com",
    "subject":"HTML Test",
    "body":"<h1>Header</h1><p>Paragraph</p><ul><li>Item 1</li><li>Item 2</li></ul>"
  }'
```

### Scenario 3: Multiple Emails (loop-5x)
```bash
for i in {1..5}; do
  echo "Sending email #$i..."
  curl -X POST http://localhost:3000/api/send-email \
    -H "Content-Type: application/json" \
    -d "{\"to\":\"delonicligia@gmail.com\",\"subject\":\"Email #$i\",\"body\":\"<p>Test email #$i</p>\"}"
  sleep 2
done
```

---

## 🎯 What's Working

✅ **RabbitMQ** - Message Queue (amqplib)
✅ **Nodemailer** - Real Email Sender  
✅ **Gmail SMTP** - Email Service (delonicligia@gmail.com)
✅ **ES Modules** - Modern JavaScript
✅ **API Validation** - Error handling
✅ **Queue Processing** - Auto-consumed & acknowledged

---

## 📖 Dokumentasi Lengkap

- [TESTING_GUIDE.md](TESTING_GUIDE.md) - Panduan detail lengkap
- [TESTING_COMMANDS.md](TESTING_COMMANDS.md) - Kumpulan commands
- [QUICK_START.md](QUICK_START.md) - Setup guide
- [README.md](README.md) - Overview

---

**Status**: ✅ Ready for Testing & Production


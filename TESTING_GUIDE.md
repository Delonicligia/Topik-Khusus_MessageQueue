# Testing Guide - Message Queue Email Service

Panduan lengkap untuk testing aplikasi dengan RabbitMQ dan email sender real.

## ✅ Prerequisites Check

Sebelum testing, pastikan:

### 1. Node.js Version
```bash
node --version
npm --version
```

Direkomendasikan Node.js 16+

### 2. RabbitMQ Status
Cek apakah RabbitMQ running:

**Jika menggunakan Docker:**
```bash
docker ps | grep rabbitmq
```

**Jika menggunakan Windows Service:**
```powershell
Get-Service rabbitmq
```

**Jika menggunakan Linux:**
```bash
sudo systemctl status rabbitmq-server
```

### 3. .env Configuration
```bash
# Di Windows PowerShell
cat .env

# Di Linux/Mac
cat .env
```

Verifikasi ada 4 variable:
- `PORT=3000`
- `RABBITMQ_URL=amqp://localhost`
- `MAIL_USER=delonicligia@gmail.com`
- `MAIL_PASS=tkod qrva zliv lmyp`

## 🚀 Step 1: Start Aplikasi

### Option A: Development Mode (dengan auto-reload)
Terminal 1:
```bash
npm run dev
```

Expected output:
```
🔍 Validating email configuration...
✅ Email service initialized successfully
   From: delonicligia@gmail.com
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

### Option B: Production Mode
```bash
npm start
```

## 🧪 Step 2: Testing

Buka terminal baru (jangan close terminal aplikasi) dan jalankan test:

### TEST 1: Health Check API

**Endpoint:** GET http://localhost:3000/health

**Command (PowerShell):**
```powershell
$response = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method Get
Write-Host $response.Content
```

**Command (CMD/cURL):**
```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-03-28T10:00:00.000Z"
}
```

---

### TEST 2: Home/Info Endpoint

**Endpoint:** GET http://localhost:3000/

**Command (PowerShell):**
```powershell
$response = Invoke-WebRequest -Uri "http://localhost:3000/" -Method Get
Write-Host $response.Content
```

**Expected Response:**
```json
{
  "message": "Message Queue Email Service API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "sendEmail": "POST /api/send-email",
    "health": "GET /health"
  }
}
```

---

### TEST 3: Send Email (UTAMA)

**Endpoint:** POST http://localhost:3000/api/send-email

#### Method A: PowerShell

```powershell
$emailData = @{
    to = "recipient@gmail.com"        # ← GANTI dengan email penerima
    subject = "Test Email dari RabbitMQ"
    body = "<h1>Hello!</h1><p>Ini adalah test email dari message queue.</p>"
    text = "Hello! Ini adalah test email dari message queue."
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $emailData

Write-Host $response.Content
```

#### Method B: cURL (CMD/PowerShell)

```bash
curl -X POST http://localhost:3000/api/send-email ^
  -H "Content-Type: application/json" ^
  -d "{\"to\":\"recipient@gmail.com\",\"subject\":\"Test Email\",\"body\":\"<h1>Hello!</h1><p>Test email</p>\"}"
```

#### Method C: cURL (Linux/WSL)

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@gmail.com",
    "subject": "Test Email dari RabbitMQ",
    "body": "<h1>Hello!</h1><p>Ini adalah test email dari message queue.</p>",
    "text": "Hello! Ini adalah test email dari message queue."
  }'
```

#### Method D: Postman

1. **Create Request:**
   - Method: `POST`
   - URL: `http://localhost:3000/api/send-email`

2. **Headers Tab:**
   - Key: `Content-Type`
   - Value: `application/json`

3. **Body Tab** (select "raw" -> "JSON"):
   ```json
   {
     "to": "recipient@gmail.com",
     "subject": "Test Email dari RabbitMQ",
     "body": "<h1>Hello!</h1><p>Ini adalah test email dari message queue.</p>",
     "text": "Hello! Ini adalah test email dari message queue."
   }
   ```

4. **Click Send**

#### Expected Response (202 Accepted):

```json
{
  "success": true,
  "message": "Email queued successfully",
  "data": {
    "to": "recipient@gmail.com",
    "subject": "Test Email dari RabbitMQ",
    "body": "<h1>Hello!</h1><p>Ini adalah test email dari message queue.</p>",
    "text": "Hello! Ini adalah test email dari message queue."
  }
}
```

#### Console Output (di Terminal Aplikasi):

```
📬 Email message queued: {
  to: 'recipient@gmail.com',
  subject: 'Test Email dari RabbitMQ',
  timestamp: '2024-03-28T10:00:00.000Z'
}

📨 Processing email message:
   To: recipient@gmail.com
   Subject: Test Email dari RabbitMQ
   ✉️  Message ID: <abc123@gmail.com>
   📤 Response: 250 2.0.0 OK
✅ Message acknowledged and email sent successfully
```

---

## 🧪 TEST 4: Multiple Emails (Stress Test)

Kirim multiple emails untuk test queue handling:

**PowerShell Loop:**
```powershell
for ($i = 1; $i -le 5; $i++) {
    $emailData = @{
        to = "recipient@gmail.com"
        subject = "Test Email #$i"
        body = "<h1>Email #$i</h1><p>Ini adalah test email ke-$i dari message queue.</p>"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
      -Method Post `
      -Headers @{"Content-Type"="application/json"} `
      -Body $emailData

    Write-Host "Email #$i sent: $(($response.Content | ConvertFrom-Json).success)"
    Start-Sleep -Seconds 2
}
```

---

## ❌ TEST 5: Error Handling

### Error 1: Invalid Email Format

**Request:**
```json
{
  "to": "bukan-email",
  "subject": "Test",
  "body": "Test"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Invalid email format for \"to\" field"
}
```

### Error 2: Missing Required Fields

**Request:**
```json
{
  "to": "test@gmail.com",
  "subject": "Test"
  // ← body missing
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Missing required fields: to, subject, body"
}
```

### Error 3: Non-existent Endpoint

**Request:** GET http://localhost:3000/invalid-path

**Expected Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Route not found"
}
```

---

## 🔍 Monitoring

### Monitor Console Output

Lihat real-time processing dari aplikasi:
- Email yang di-queue
- Email yang sedang diproses
- Message ID dari Gmail
- Status pengiriman

### Monitor RabbitMQ Management UI

Jika menggunakan Docker RabbitMQ dengan management plugin:
- URL: http://localhost:15672
- Default credentials: guest / guest

Lihat:
- Queue status
- Message count
- Consumers

---

## ✨ Test Scenarios

### Scenario 1: Basic Email (HTML)

```json
{
  "to": "user@example.com",
  "subject": "Welcome!",
  "body": "<h1>Welcome to Our Service!</h1><p>Thank you for joining us.</p>"
}
```

### Scenario 2: Email dengan Text Version

```json
{
  "to": "user@example.com",
  "subject": "Welcome!",
  "body": "<h1>Welcome to Our Service!</h1><p>Thank you for joining us.</p>",
  "text": "Welcome to Our Service! Thank you for joining us."
}
```

### Scenario 3: Complex HTML Email

```json
{
  "to": "user@example.com",
  "subject": "Order Confirmation #12345",
  "body": "<html><body><h1>Order Confirmation</h1><p>Order ID: 12345</p><table><tr><td>Item 1</td><td>$10.00</td></tr><tr><td>Item 2</td><td>$20.00</td></tr></table><p><strong>Total: $30.00</strong></p></body></html>",
  "text": "Order Confirmation #12345. Order ID: 12345. Total: $30.00"
}
```

### Scenario 4: Email dengan Data Dinamis

```json
{
  "to": "delonicligia@gmail.com",
  "subject": "Laporan Daily - 28 Maret 2024",
  "body": "<h2>Daily Report</h2><ul><li>Emails Sent: 42</li><li>Success Rate: 98.5%</li><li>Average Time: 2.3s</li></ul>"
}
```

---

## 📊 Test Checklist

Gunakan checklist ini untuk memastikan semua berfungsi:

- [ ] Health check endpoint (GET /health) → 200 OK
- [ ] Home endpoint (GET /) → 200 OK dengan info lengkap
- [ ] Send email endpoint (POST /api/send-email) → 202 Accepted
- [ ] Email diterima di inbox penerima
- [ ] Email format HTML benar
- [ ] Multiple emails berfungsi
- [ ] Invalid email format error → 400 Bad Request
- [ ] Missing fields error → 400 Bad Request
- [ ] Non-existent endpoint → 404 Not Found
- [ ] Console log menunjukkan email queued & processed
- [ ] Message acknowledged di console

---

## 🐛 Troubleshooting

### Problem 1: Connection Refused (amqp)

```
Error: connect ECONNREFUSED 127.0.0.1:5672
```

**Solution:**
- Pastikan RabbitMQ running
- Check port 5672 tidak ada yang block
- Restart RabbitMQ service

### Problem 2: MALL_PASS Invalid

```
Error: 421 Service not available
```

**Solution:**
- Verifikasi MAIL_PASS benar di .env
- Pastikan menggunakan App Password (bukan password akun biasa)
- Generate ulang dari https://myaccount.google.com/apppasswords
- Format: `tkod qrva zliv lmyp` (ada spasi OK)

### Problem 3: Email Tidak Diterima

**Checklist:**
- [ ] Email penerima benar (cek tanda kutip)
- [ ] Console menunjukkan email sent
- [ ] Cek folder Spam/Junk
- [ ] Cek spam filter di Gmail recipient
- [ ] Coba dengan email lain

### Problem 4: Timeout saat Kirim

```
Timeout: Email service taking too long
```

**Solution:**
- Cek internet connection
- Cek Gmail credentials
- Restart aplikasi
- Check MAIL_PORT (default: 587)

### Problem 5: Module Not Found

```
Cannot find module 'amqplib' or 'nodemailer'
```

**Solution:**
```bash
npm install
```

---

## 📈 Performance Testing

### Load Test: Kirim 100 Emails

**PowerShell Script:**
```powershell
$startTime = Get-Date
for ($i = 1; $i -le 100; $i++) {
    $emailData = @{
        to = "recipient@gmail.com"
        subject = "Load Test Email #$i"
        body = "<p>Load test email #$i</p>"
    } | ConvertTo-Json

    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
          -Method Post `
          -Headers @{"Content-Type"="application/json"} `
          -Body $emailData `
          -TimeoutSec 10

        if (($response.Content | ConvertFrom-Json).success) {
            Write-Host "✓ Email #$i sent"
        }
    } catch {
        Write-Host "✗ Email #$i failed: $_"
    }
    
    # Delay to avoid overwhelming
    Start-Sleep -Milliseconds 500
}
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds
Write-Host "`nTotal time: $duration seconds"
```

---

## 📝 Notes

1. **Setiap email akan di-queue** terlebih dahulu sebelum diproses
2. **Processing order** = FIFO (First In First Out)
3. **Consumer akan process** otomatis setelah email masuk ke queue
4. **Console log** menunjukkan setiap step processing
5. **Error handling** → Email akan di-retry jika gagal
6. **Real email** benar-benar terkirim via Gmail SMTP

---

## 🎯 Kesimpulan Testing

Setelah semua test berhasil:
- ✅ RabbitMQ Queue berfungsi
- ✅ Email Producer (API) berfungsi
- ✅ Email Consumer berfungsi
- ✅ Gmail SMTP berfungsi
- ✅ Email benar-benar terkirim

Aplikasi **siap production** 🚀

---

**Version**: 1.0.0
**Date**: March 28, 2024

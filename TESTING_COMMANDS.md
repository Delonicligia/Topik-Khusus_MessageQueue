# Testing Commands Repository

Kumpulan command siap copy-paste untuk testing aplikasi.

## 🚀 Quick Start Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Start RabbitMQ (Docker)
```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### 3. Start Application (Terminal 1)
```bash
npm run dev
```

### 4. Run Tests (Terminal 2)

---

## 📋 TEST COMMANDS

### Health Check
```bash
curl http://localhost:3000/health
```

### Home/Info
```bash
curl http://localhost:3000/
```

---

## 📧 SEND EMAIL - Copy & Paste Commands

### Method 1: Basic cURL (Ganti recipient@gmail.com)
```bash
curl -X POST http://localhost:3000/api/send-email ^
  -H "Content-Type: application/json" ^
  -d "{\"to\":\"recipient@gmail.com\",\"subject\":\"Test Email\",\"body\":\"<h1>Hello</h1><p>Test message</p>\"}"
```

### Method 2: HTML Email (Recommend)
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@gmail.com",
    "subject": "Test Email dari RabbitMQ",
    "body": "<h1>Welcome!</h1><p>Ini adalah test email menggunakan RabbitMQ message queue dan Nodemailer.</p><ul><li>RabbitMQ: <strong>Queue</strong></li><li>Email: <strong>Gmail SMTP</strong></li><li>ES Modules: <strong>Yes</strong></li></ul>",
    "text": "Welcome! Ini adalah test email menggunakan RabbitMQ message queue dan Nodemailer."
  }'
```

### Method 3: PowerShell (Windows)
```powershell
$emailData = @{
    to = "recipient@gmail.com"
    subject = "Test Email dari RabbitMQ"
    body = "<h1>Welcome!</h1><p>Ini adalah test email dari message queue.</p>"
    text = "Welcome! Ini adalah test email dari message queue."
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $emailData

$response.Content | ConvertFrom-Json | ConvertTo-Json
```

---

## 🔄 Multiple Emails Test

### Send 5 Emails (PowerShell)
```powershell
for ($i = 1; $i -le 5; $i++) {
    $emailData = @{
        to = "recipient@gmail.com"
        subject = "Test Email #$i"
        body = "<h1>Email #$i</h1><p>Ini adalah test email ke-$i dari message queue.</p><p>Timestamp: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
      -Method Post `
      -Headers @{"Content-Type"="application/json"} `
      -Body $emailData

    $result = $response.Content | ConvertFrom-Json
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Email #$i - Success: $($result.success)"
    
    Start-Sleep -Seconds 1
}
```

### Send 10 Emails (bash)
```bash
#!/bin/bash

for i in {1..10}; do
  curl -X POST http://localhost:3000/api/send-email \
    -H "Content-Type: application/json" \
    -d "{
      \"to\": \"recipient@gmail.com\",
      \"subject\": \"Test Email #$i\",
      \"body\": \"<h1>Email #$i</h1><p>Ini adalah test email ke-$i</p>\"
    }"
  
  echo ""
  echo "Email #$i sent"
  sleep 1
done
```

---

## ❌ Error Testing

### Test: Invalid Email Format
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "bukan-email",
    "subject": "Test",
    "body": "Test"
  }'
```

Expected: 400 Bad Request dengan message "Invalid email format"

### Test: Missing Fields
```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@gmail.com",
    "subject": "Test"
  }'
```

Expected: 400 Bad Request dengan message "Missing required fields"

### Test: Invalid Path
```bash
curl http://localhost:3000/invalid-endpoint
```

Expected: 404 Not Found

---

## 🧪 Postman Collection (Manual)

### Create Collection:

**Request 1: Health Check**
```
GET http://localhost:3000/health
```

**Request 2: Home**
```
GET http://localhost:3000/
```

**Request 3: Send Email**
```
POST http://localhost:3000/api/send-email
Content-Type: application/json

{
  "to": "recipient@gmail.com",
  "subject": "Test from Postman",
  "body": "<h1>Hello from Postman!</h1>",
  "text": "Hello from Postman!"
}
```

**Request 4: Test Invalid Email**
```
POST http://localhost:3000/api/send-email
Content-Type: application/json

{
  "to": "invalid-email",
  "subject": "Test",
  "body": "Test"
}
```

---

## 📊 Advanced: Load Testing

### Simulate 50 concurrent requests (PowerShell)
```powershell
$jobs = @()

for ($i = 1; $i -le 50; $i++) {
    $job = Start-Job -ScriptBlock {
        param($emailNum)
        
        $emailData = @{
            to = "recipient@gmail.com"
            subject = "Load Test Email #$emailNum"
            body = "<h1>Load Test #$emailNum</h1><p>Concurrent test email.</p>"
        } | ConvertTo-Json

        $startTime = Get-Date
        
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
              -Method Post `
              -Headers @{"Content-Type"="application/json"} `
              -Body $emailData `
              -TimeoutSec 30

            $endTime = Get-Date
            $duration = ($endTime - $startTime).TotalMilliseconds

            [PSCustomObject]@{
                Number = $emailNum
                Success = ($response.Content | ConvertFrom-Json).success
                Duration = "${duration}ms"
            }
        } catch {
            [PSCustomObject]@{
                Number = $emailNum
                Success = $false
                Error = $_.Exception.Message
            }
        }
    } -ArgumentList $i

    $jobs += $job
}

# Wait for all jobs to complete
$results = $jobs | Wait-Job | Receive-Job

# Show results
$results | Format-Table -AutoSize

# Statistics
$successCount = ($results | Where-Object { $_.Success -eq $true }).Count
$failCount = ($results | Where-Object { $_.Success -eq $false }).Count

Write-Host "`nStatistics:"
Write-Host "Total: $($results.Count)"
Write-Host "Success: $successCount"
Write-Host "Failed: $failCount"
Write-Host "Success Rate: $(($successCount / $results.Count * 100).ToString('F2'))%"
```

---

## 🔍 Monitoring Commands

### Check if services are running

**RabbitMQ (Docker)**
```bash
docker ps | grep rabbitmq
```

**Node Application**
```bash
# Windows PowerShell
Get-Process node

# Linux/Mac
ps aux | grep node
```

---

## 📈 Response Time Testing

### Measure response time (PowerShell)
```powershell
$iterations = 10
$times = @()

for ($i = 0; $i -lt $iterations; $i++) {
    $emailData = @{
        to = "recipient@gmail.com"
        subject = "Response Time Test"
        body = "<p>Test #$($i+1)</p>"
    } | ConvertTo-Json

    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
      -Method Post `
      -Headers @{"Content-Type"="application/json"} `
      -Body $emailData
    
    $stopwatch.Stop()
    $times += $stopwatch.ElapsedMilliseconds
    
    Write-Host "Request #$($i+1): $($stopwatch.ElapsedMilliseconds)ms"
}

$avgTime = [math]::Average($times)
$maxTime = [math]::Max($times)
$minTime = [math]::Min($times)

Write-Host "`nStatistics:"
Write-Host "Average: ${avgTime}ms"
Write-Host "Max: ${maxTime}ms"
Write-Host "Min: ${minTime}ms"
```

---

## 🎯 Complete Test Scenario

### Full Test Flow (PowerShell)

```powershell
Write-Host "╔════════════════════════════════════════╗"
Write-Host "║   Message Queue Email Service Testing  ║"
Write-Host "╚════════════════════════════════════════╝"

# Test 1: Health Check
Write-Host "`n[Test 1] Health Check"
$health = curl http://localhost:3000/health -UseBasicParsing
if ($health.StatusCode -eq 200) {
    Write-Host "✓ Health check passed"
} else {
    Write-Host "✗ Health check failed"
    exit
}

# Test 2: Home Endpoint
Write-Host "`n[Test 2] Home Endpoint"
$home = curl http://localhost:3000/ -UseBasicParsing
if ($home.StatusCode -eq 200) {
    Write-Host "✓ Home endpoint passed"
} else {
    Write-Host "✗ Home endpoint failed"
    exit
}

# Test 3: Send Single Email
Write-Host "`n[Test 3] Send Single Email"
$emailData = @{
    to = "recipient@gmail.com"
    subject = "Test Email $(Get-Date -Format 'HH:mm:ss')"
    body = "<h1>Test Email</h1><p>Ini adalah test email.</p>"
} | ConvertTo-Json

$sendResult = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $emailData -UseBasicParsing

$sendSuccess = ($sendResult.Content | ConvertFrom-Json).success
if ($sendSuccess) {
    Write-Host "✓ Email sent successfully"
} else {
    Write-Host "✗ Failed to send email"
}

# Test 4: Error Handling
Write-Host "`n[Test 4] Error Handling - Invalid Email"
try {
    $errorData = @{
        to = "invalid-email"
        subject = "Test"
        body = "Test"
    } | ConvertTo-Json

    $errorResult = Invoke-WebRequest -Uri "http://localhost:3000/api/send-email" `
      -Method Post `
      -Headers @{"Content-Type"="application/json"} `
      -Body $errorData -UseBasicParsing

    Write-Host "✗ Should have returned error for invalid email"
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "✓ Error handling working correctly"
    } else {
        Write-Host "✗ Unexpected error status"
    }
}

Write-Host "`n╔════════════════════════════════════════╗"
Write-Host "║   Testing Complete                    ║"
Write-Host "╚════════════════════════════════════════╝"
```

---

## 📞 Quick Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev` | Start with auto-reload |
| `npm start` | Start production |
| `curl http://localhost:3000/health` | Health check |
| `docker ps \| grep rabbitmq` | Check RabbitMQ running |

---

**Tips:**
- Selalu ganti `recipient@gmail.com` dengan email penerima
- Monitor console aplikasi saat testing
- Cek email Junk/Spam folder
- Verifikasi credentials di .env


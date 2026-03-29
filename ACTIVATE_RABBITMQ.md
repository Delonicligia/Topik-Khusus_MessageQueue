# 🐰 Mengaktifkan RabbitMQ Lokal

Panduan untuk menjalankan RabbitMQ yang sudah di-download di Windows.

## 📍 Step 1: Verifikasi Instalasi

### Cek apakah RabbitMQ sudah terinstall

**Option A: Dari PowerShell**
```powershell
# Cari folder RabbitMQ
Get-ChildItem "C:\Program Files" -Filter "*rabbitmq*" -Directory

# atau
Get-ChildItem "C:\Program Files (x86)" -Filter "*rabbitmq*" -Directory
```

**Option B: Manual - Browse ke folder**
- `C:\Program Files\RabbitMQ Server\` (typical default location)
- `C:\Program Files (x86)\RabbitMQ Server\`

---

## 🚀 Step 2: Jalankan RabbitMQ

### Method 1: Sebagai Windows Service (Recommended)

**Check status service:**
```powershell
# PowerShell (Run as Administrator)
Get-Service RabbitMQ
```

**Start Service:**
```powershell
# PowerShell (Run as Administrator)
Start-Service RabbitMQ
```

**Verify running:**
```powershell
Get-Service RabbitMQ | Select-Object Name, Status
```

Expected output:
```
Name     Status
----     ------
RabbitMQ Running
```

---

### Method 2: Run Command Line Tools

**Buka Command Prompt atau PowerShell sebagai Administrator:**

```bash
# Navigate ke RabbitMQ folder (ganti path sesuai instalasi Anda)
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.x.x\sbin"
```

**Start RabbitMQ:**
```bash
# Windows Command Prompt
rabbitmq-service.bat start

# atau
rabbitmq-server.bat
```

**Expected output:**
```
  ##  ##      RabbitMQ ...
  ##  ##
  ##########  Licensed under the MPL 2.0
  ########## Copyright (c) 2022 VMware, Inc. or its affiliates All Rights Reserved
  ##########

Starting broker...
```

---

### Method 3: RabbitMQ Management UI (Recommended)

**Enable Management Plugin:**
```bash
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.x.x\sbin"
rabbitmq-plugins.bat enable rabbitmq_management
```

**Open browser:**
- URL: http://localhost:15672
- Username: `guest`
- Password: `guest`

---

## ✅ Verify RabbitMQ Running

### Test 1: Check Port 5672 (AMQP)
```powershell
# PowerShell
Test-NetConnection -ComputerName localhost -Port 5672

# Expected output:
# TcpTestSucceeded : True
```

### Test 2: Check Port 15672 (Management UI)
```powershell
Test-NetConnection -ComputerName localhost -Port 15672
```

### Test 3: Test dengan telnet
```bash
telnet localhost 5672
```

Expected: Connection successful

---

## 🎯 Quick Activation Steps (Copy & Paste)

### PowerShell (Run as Administrator)

```powershell
# 1. Check status
Get-Service RabbitMQ | Select-Object Name, Status

# 2. Start service
Start-Service RabbitMQ

# 3. Verify running
Get-Service RabbitMQ | Select-Object Name, Status

# 4. Test connection
Test-NetConnection -ComputerName localhost -Port 5672
```

### Command Prompt (Run as Administrator)

```bash
# 1. Navigate ke RabbitMQ folder
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.13.0\sbin"

# 2. Start service
rabbitmq-service.bat start

# 3. Check status
rabbitmq-service.bat status
```

---

## 🌐 Access Management Console

Setelah RabbitMQ running:

1. **Open Browser:**
   - URL: http://localhost:15672

2. **Default Login:**
   - Username: `guest`
   - Password: `guest`

3. **Dashboard menunjukkan:**
   - Queue status
   - Message rate
   - Connected clients
   - Node information

---

## ⚙️ Konfigurasi Environment Variable (Optional)

Jika ingin setup permanent path untuk RabbitMQ:

**Windows:**

1. Buka **Environment Variables:**
   - Windows Key → "Edit environment variables"
   - atau: Control Panel → System → Advanced System Settings
   - Tab: Environment Variables

2. Click **New** (System variables):
   - Variable name: `RABBITMQ_HOME`
   - Variable value: `C:\Program Files\RabbitMQ Server\rabbitmq_server-3.13.0`

3. Click **Edit PATH** variable:
   - Add: `%RABBITMQ_HOME%\sbin`

4. **Restart Command Prompt / PowerShell**

**Setelah itu bisa run dari mana saja:**
```bash
rabbitmq-service.bat start
```

---

## 🐛 Troubleshooting

### Error 1: "Service not found"
```
RabbitMQ service is not installed
```

**Solution:**
- Download dan install RabbitMQ dari https://www.rabbitmq.com/install-windows.html
- Atau reinitialize service:
```powershell
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.x.x\sbin"
rabbitmq-service.bat remove  # Remove old service
rabbitmq-service.bat install # Reinstall service
```

### Error 2: "Port 5672 already in use"
```
Could not bind to port 5672
```

**Solution - Find & kill process:**
```powershell
# PowerShell (Run as Administrator)
netstat -ano | findstr :5672
taskkill /PID <PID> /F
```

### Error 3: "Access denied" saat start service
```
Access denied
```

**Solution:**
- Run Command Prompt / PowerShell sebagai **Administrator**
- Or install dengan admin privileges

### Error 4: Erlang not found
```
Erlang not installed or not in PATH
```

**Solution:**
- RabbitMQ membutuhkan Erlang
- Download & install Erlang dari https://www.erlang.org/downloads
- atau download RabbitMQ installer (sudah include Erlang)

---

## 📊 Status Commands

### Check Service Status
```powershell
# PowerShell
Get-Service RabbitMQ

# Detailed info
Get-Service RabbitMQ | Format-List *
```

### Stop RabbitMQ
```powershell
# PowerShell
Stop-Service RabbitMQ

# Atau dari sbin folder
rabbitmq-service.bat stop
```

### Restart RabbitMQ
```powershell
# PowerShell
Restart-Service RabbitMQ

# Atau
Stop-Service RabbitMQ
Start-Service RabbitMQ
```

---

## 🔍 Enable Debug/Verbose Logging

**Untuk debugging:**
```bash
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.x.x\sbin"

# Run dengan logging ke console
rabbitmq-server.bat
```

---

## ✨ Verify Aplikasi Bisa Connect

Setelah rabbitmq jalan, test aplikasi:

**Terminal 1 - RabbitMQ running (check dengan):**
```powershell
Get-Service RabbitMQ | Select-Object Status
```

**Terminal 2 - Start Aplikasi:**
```bash
npm run dev
```

**Expected output di Terminal 2:**
```
✅ Producer connected and configured
✅ Consumer connected and ready to consume messages
🎧 Consumer started, waiting for messages...
```

Jika ada error koneksi, berarti RabbitMQ belum jalan dengan benar.

---

## 📋 Checklist Aktivasi RabbitMQ

- [ ] Folder RabbitMQ ada di `C:\Program Files\`
- [ ] Run PowerShell/CMD as Administrator
- [ ] Jalankan: `Start-Service RabbitMQ` atau `rabbitmq-service.bat start`
- [ ] Verify: `Get-Service RabbitMQ` status = Running
- [ ] Test: `telnet localhost 5672` → Connected
- [ ] Browser: http://localhost:15672 → Login berhasil (guest/guest)
- [ ] Aplikasi Node.js bisa connect ke RabbitMQ

---

## 🎯 Summary

**Quick Activation (Windows PowerShell as Admin):**
```powershell
Start-Service RabbitMQ
Get-Service RabbitMQ
```

**Quick Activation (CMD as Admin):**
```bash
cd "C:\Program Files\RabbitMQ Server\rabbitmq_server-3.13.0\sbin"
rabbitmq-service.bat start
rabbitmq-service.bat status
```

**Access UI:**
- http://localhost:15672
- guest / guest

**Verify Node.js dapat connect:**
```bash
npm run dev
# Check output untuk "✅ Producer connected"
```

---

## 📞 Next Steps

1. ✅ Start RabbitMQ service
2. ✅ Verify dengan `Get-Service RabbitMQ` → Status: Running
3. ✅ Test connection ke localhost:5672
4. ✅ Run aplikasi: `npm run dev`
5. ✅ Send test email (lihat [TEST_NOW.md](TEST_NOW.md))

---

**Version**: 1.0.0
**OS**: Windows
**RabbitMQ**: 3.x+
**Status**: Ready to activate

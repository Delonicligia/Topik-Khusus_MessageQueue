/**
 * Email Producer REST API
 * Dokumentasi testing endpoint untuk mengirim email
 */

// 1. SEND EMAIL (Mentransmit email ke queue)
// Method: POST
// URL: http://localhost:3000/api/send-email
// Content-Type: application/json

// Request Body:
{
  "to": "recipient@example.com",
  "subject": "Welcome!",
  "body": "Hello, thank you for using our service."
}

// Expected Response (202 Accepted):
{
  "success": true,
  "message": "Email queued successfully",
  "data": {
    "to": "recipient@example.com",
    "subject": "Welcome!",
    "body": "Hello, thank you for using our service."
  }
}

// 2. HEALTH CHECK
// Method: GET
// URL: http://localhost:3000/health

// Expected Response:
{
  "status": "OK",
  "timestamp": "2024-03-28T10:00:00.000Z"
}

// 3. HOME
// Method: GET
// URL: http://localhost:3000

// Expected Response:
{
  "message": "Message Queue Email Service API",
  "version": "1.0.0",
  "status": "running"
}

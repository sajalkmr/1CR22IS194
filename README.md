## URL Shortener (Backend) + Reusable Logging (Node.js)

Minimal URL shortener microservice with test-server logging integration.

### Layout
- `Logging Middleware/` reusable logger calling `#`
- `Backend Test Submission/` Express service exposing the required endpoints

### Prerequisites
- Node.js 18+ and npm

### Install
```bash
cd "Logging Middleware" && npm install
cd "../Backend Test Submission" && npm install
```

### Auth token (required for logs)
- WSL bash:
```bash
export ACCESS_TOKEN="<paste access token>"
```
- Windows PowerShell:
```powershell
$env:ACCESS_TOKEN="<paste access token>"
```

### Run
```bash
cd "Backend Test Submission"
npm start
```

### Endpoints
- POST `/shorturls`
  - Body: `{ "url": string, "validity?": number (minutes, default 30), "shortcode?": string }`
  - 201: `{ "shortLink": string, "expiry": ISO8601 }`
- GET `/:shortcode` → 302 redirect to original URL (tracks a click)
- GET `/shorturls/:shortcode` → stats JSON

### Quick test (WSL)
```bash
curl -s -X POST http://localhost:3000/shorturls \
  -H "Content-Type: application/json" \
  -d '{"url":"https://site.com","validity":40}'

curl -I http://localhost:3000/<code>
curl -s http://localhost:3000/shorturls/<code>
```

### Screenshots
![Screenshot 1](1.PNG)
![Screenshot 2](2.PNG)


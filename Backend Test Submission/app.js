const express = require('express');
const { Log } = require('../Logging Middleware/log');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  Log('backend', 'info', 'middleware', `Incoming request: ${req.method} ${req.url}`);
  next();
});

app.get('/test', (req, res) => {
  Log('backend', 'debug', 'handler', 'Handling /test route');
  res.send('Test route');
});

app.use((err, req, res, next) => {
  Log('backend', 'error', 'handler', `Error: ${err.message}`);
  res.status(500).send('Internal Server Error');
});

app.listen(2000, () => {
  Log('backend', 'info', 'config', 'Server started on port 2000');
});

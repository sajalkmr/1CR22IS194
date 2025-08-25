const axios = require('axios');
require('dotenv').config();

const LOG_API = 'http://20.244.56.144/evaluation-service/logs';

async function Log(stack, level, pkg, message) {
  try {
    const response = await axios.post(
      LOG_API,
      {
        stack: stack.toLowerCase(),
        level: level.toLowerCase(),
        package: pkg.toLowerCase(),
        message
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('Log created:', response.data);
  } catch (error) {
    console.error('Logging failed:', error.response?.data || error.message);
  }
}

module.exports = { Log };

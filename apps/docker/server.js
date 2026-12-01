const express = require('express');
const { template } = require('lodash');

const app = express();
const renderStatus = template('Service <%= name %> is healthy');

app.get('/health', (_request, response) => {
  response.json({ status: renderStatus({ name: 'orders' }) });
});

app.listen(3000, () => {
  console.log('Status API listening on port 3000');
});

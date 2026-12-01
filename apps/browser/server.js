const express = require('express');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const port = Number(process.env.PORT || 4173);
app.listen(port, () => {
  console.log(`Cart demo listening on http://127.0.0.1:${port}`);
});

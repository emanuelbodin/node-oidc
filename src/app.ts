import express from 'express';
import cookies from 'cookie-parser';

import { router } from './router.js';
const app = express();
app.use(cookies());

app.use(router);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});

import 'dotenv/config';
import app from './app.js';
import { assertAuthConfiguration } from './config/auth.js';
import connectDB from './config/database.js';

const port = process.env.PORT || 5000;

try {
  assertAuthConfiguration();
  await connectDB();
  app.listen(port, () => {
    console.log(`JobTrack API listening on port ${port}`);
  });
} catch (error) {
  console.error('Unable to start the API:', error.message);
  process.exit(1);
}

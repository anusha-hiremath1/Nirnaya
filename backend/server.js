import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { configureApiApp } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  // Connect to MongoDB Atlas before accepting HTTP requests
  await connectDB({ exitOnError: true });

  const app = express();
  configureApiApp(app);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Backend] NirnayaAI API server running on http://localhost:${PORT}`);
  });
};

startServer();

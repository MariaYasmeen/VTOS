import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import testRouter from './routes/test.js';

dotenv.config();

// Express application instance and core middleware
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api', testRouter);

// Health endpoint
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Connect to MongoDB (if configured) then start HTTP server.
const start = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB(process.env.MONGODB_URI);
    } else {
      console.warn('MONGODB_URI not set. Starting server without DB connection.');
    }
  } catch (err) {
    console.warn('DB connection failed. Starting server without DB. Error:', err?.message);
  }
  app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
};

start();
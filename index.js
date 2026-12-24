// index.js

import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors'; // ✅ Add this
import path from 'path';
import { fileURLToPath } from 'url';
import adminRoutes from './routes/adminRoutes.js';
import apiRoutes from './routes/api.js';
import requireAdmin from './middleware/requireAdmin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Allow cross-origin requests from Vercel + Local
app.use(cors({
  origin: ['https://mahak-patel.vercel.app', 'http://localhost:5173'],
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ✅ Add these lines:
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected!'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Routes
// /api stays public for the portfolio. Everything after it needs a login.
app.use('/api', apiRoutes);
app.use(requireAdmin, adminRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
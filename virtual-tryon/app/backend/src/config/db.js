import mongoose from 'mongoose';

// Establish a connection to MongoDB using Mongoose.
// Exits the process if a fatal error occurs.
export async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is not defined');
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}
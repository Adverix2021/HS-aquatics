import mongoose from 'mongoose';

/**
 * Connects to MongoDB database using the MONGO_URI from environment variables.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}. Continuing server execution with database disconnected.`);
  }
};

export default connectDB;

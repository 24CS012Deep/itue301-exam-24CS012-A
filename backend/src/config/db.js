import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitzone_db';

  try {
    console.log(`[DB] Connecting to MongoDB at ${uri}...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[DB] MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.warn(`[DB] Warning: Could not connect to MongoDB at ${uri}: ${error.message}`);
    console.log(`[DB] Tip: Make sure your MongoDB service is running locally or provide a valid MONGO_URI (e.g. MongoDB Atlas) in backend/.env`);
    return null;
  }
};

export const closeDB = async () => {
  await mongoose.connection.close().catch(() => {});
};

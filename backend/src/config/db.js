import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in backend/.env');
  }
  if (uri.includes('<db_password>')) {
    throw new Error('Replace <db_password> in backend/.env with your actual MongoDB Atlas password.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`You successfully connected to MongoDB! (${mongoose.connection.host}/${mongoose.connection.name})`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

export { connectDB as connectToMongoDB, disconnectDB as disconnectFromMongoDB };

import mongoose from 'mongoose';

export async function connectDatabase(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.warn('⚠️  DATABASE_URL not set. Running without database connection.');
    return;
  }

  try {
    await mongoose.connect(databaseUrl);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

export function getDatabase() {
  return mongoose.connection;
}
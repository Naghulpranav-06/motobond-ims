import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGODB_URI from environment variables.
 */
export async function connectDatabase() {
  const uri =
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/motobond_industries_inventory';

  await mongoose.connect(uri);
  console.log('[Motobond Industries] Connected to MongoDB');
}

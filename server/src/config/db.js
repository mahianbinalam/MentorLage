import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);
import { MongoClient } from 'mongodb';
let client;
let db;
export async function connectDB() {
  if (db) return db;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing');
  client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  db = client.db();
  await Promise.all([
    db.collection('tuitions').createIndex({ title: 'text', subject: 'text', description: 'text' }),
    db.collection('applications').createIndex({ tuitionId: 1, studentId: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true, sparse: true })
  ]);
  console.log(`MongoDB connected: ${db.databaseName}`);
  return db;
}
export function getDB() { if (!db) throw new Error('Database is not connected'); return db; }

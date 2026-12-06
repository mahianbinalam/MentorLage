import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient } from 'mongodb';

const globalForMongo = globalThis;

const client =
  globalForMongo.mongoClient ||
  new MongoClient(process.env.MONGODB_URI);

globalForMongo.mongoClient = client;

await client.connect();

const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: true,
        defaultValue: 'student',
        input: true
      },
      plan: {
        type: 'string',
        required: true,
        defaultValue: 'free',
        input: false
      },
      phone: {
        type: 'string',
        required: false,
        input: true
      },
      bio: {
        type: 'string',
        required: false,
        input: true
      },
      image: {
        type: 'string',
        required: false,
        input: true
      }
    }
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: ['student', 'tutor'].includes(user.role)
              ? user.role
              : 'student',
            plan: 'free'
          }
        })
      }
    }
  }
});

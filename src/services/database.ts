import { MongoClient } from "mongodb";
import type { Db } from "mongodb";
import { initializeServerInfo } from "./server-info.js";

export interface DatabaseConnection {
  client: MongoClient;
  db: Db;
}

export async function connectToDatabase(): Promise<DatabaseConnection> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI must be set to connect to MongoDB Atlas.");
  }

  const dbName = process.env.MONGODB_DB?.trim() || "happy_faced_guy";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    const db = client.db(dbName);
    await Promise.all([
      db.collection("articles").createIndex({ slug: 1 }, { unique: true }),
      db.collection("articles").createIndex({ updatedAt: -1 }),
    ]);
    await initializeServerInfo(db);
    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}

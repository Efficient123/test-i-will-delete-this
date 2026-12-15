import type { Db } from "mongodb";

export interface ServerInfo {
  name: string;
  address: string;
  version: string;
  description: string;
}

interface ServerInfoDocument extends ServerInfo {
  _id: "primary";
  updatedAt: Date;
}

function collection(db: Db) {
  return db.collection<ServerInfoDocument>("server_info");
}

export async function initializeServerInfo(db: Db): Promise<void> {
  const defaults: ServerInfoDocument = {
    _id: "primary",
    name: process.env.SERVER_NAME?.trim() || "Happy Faced Guy's Server",
    address: process.env.SERVER_ADDRESS?.trim() || "Not configured yet",
    version: process.env.SERVER_VERSION?.trim() || "Not configured yet",
    description:
      process.env.SERVER_DESCRIPTION?.trim() ||
      "A place to build, explore, and make the world your own.",
    updatedAt: new Date(),
  };

  await collection(db).updateOne(
    { _id: "primary" },
    { $setOnInsert: defaults },
    { upsert: true }
  );
}

export async function getServerInfo(db: Db): Promise<ServerInfo> {
  const serverInfo = await collection(db).findOne({ _id: "primary" });
  if (!serverInfo) {
    throw new Error("Server information has not been initialized.");
  }

  const { _id: _primary, updatedAt: _updatedAt, ...info } = serverInfo;
  return info;
}

export async function updateServerInfo(
  db: Db,
  info: ServerInfo
): Promise<void> {
  await collection(db).updateOne(
    { _id: "primary" },
    { $set: { ...info, updatedAt: new Date() } },
    { upsert: true }
  );
}

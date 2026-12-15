function collection(db) {
    return db.collection("server_info");
}
export async function initializeServerInfo(db) {
    const defaults = {
        _id: "primary",
        name: process.env.SERVER_NAME?.trim() || "Happy Faced Guy's Server",
        address: process.env.SERVER_ADDRESS?.trim() || "Not configured yet",
        version: process.env.SERVER_VERSION?.trim() || "Not configured yet",
        description: process.env.SERVER_DESCRIPTION?.trim() ||
            "A place to build, explore, and make the world your own.",
        updatedAt: new Date(),
    };
    await collection(db).updateOne({ _id: "primary" }, { $setOnInsert: defaults }, { upsert: true });
}
export async function getServerInfo(db) {
    const serverInfo = await collection(db).findOne({ _id: "primary" });
    if (!serverInfo) {
        throw new Error("Server information has not been initialized.");
    }
    const { _id: _primary, updatedAt: _updatedAt, ...info } = serverInfo;
    return info;
}
export async function updateServerInfo(db, info) {
    await collection(db).updateOne({ _id: "primary" }, { $set: { ...info, updatedAt: new Date() } }, { upsert: true });
}

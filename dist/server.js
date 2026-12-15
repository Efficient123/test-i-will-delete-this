import "dotenv/config";
import { createApp } from "./app.js";
import { connectToDatabase } from "./services/database.js";
async function listen(app, port) {
    return new Promise((resolve, reject) => {
        const server = app.listen(port, () => resolve(server));
        server.once("error", reject);
    });
}
async function start() {
    const { client, db } = await connectToDatabase();
    try {
        const app = createApp(db, client);
        const port = Number(process.env.PORT) || 4000;
        const server = await listen(app, port);
        console.log(`Server listening on http://localhost:${port}/`);
        const shutdown = () => {
            server.close(() => {
                void client.close().catch((error) => {
                    console.error("Failed to close MongoDB connection:", error);
                    process.exitCode = 1;
                });
            });
        };
        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);
    }
    catch (error) {
        await client.close();
        throw error;
    }
}
void start().catch((error) => {
    console.error("Unable to start the server:", error);
    process.exitCode = 1;
});

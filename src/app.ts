import express, { type Express } from "express";
import MongoStore from "connect-mongo";
import type { MongoClient, Db } from "mongodb";
import path from "node:path";
import session from "express-session";
import { csrfMiddleware } from "./middlewares/csrf.js";
import { adminMiddleware } from "./middlewares/admin.js";
import { createRoutes } from "./routes/routes.js";
import { getServerInfo } from "./services/server-info.js";

export function createApp(db: Db, client: MongoClient): Express {
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  if (!process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD must be set before starting the server.");
  }

  const app: Express = express();
  app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : false);
  app.set("view engine", "ejs");
  app.set("views", path.resolve(process.cwd(), "views"));
  app.use(express.static(path.resolve(process.cwd(), "public")));
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use(
    session({
      store: MongoStore.create({
        client,
        dbName: db.databaseName,
        collectionName: "sessions",
        ttl: 60 * 60 * 24 * 7,
      }),
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    })
  );
  app.use(adminMiddleware);
  app.use(csrfMiddleware);
  app.use(async (req, res, next) => {
    if (req.path === "/api/serverinfo") {
      next();
      return;
    }

    res.locals.serverInfo = await getServerInfo(db);
    res.locals.siteName = res.locals.serverInfo.name;
    next();
  });
  app.use("/", createRoutes(db));

  return app;
}

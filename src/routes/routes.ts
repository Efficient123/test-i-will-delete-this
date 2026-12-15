import { Router } from "express";
import type { Db } from "mongodb";
import { createAdminRoutes } from "./admin.js";
import { createPublicRoutes } from "./public.js";

export function createRoutes(db: Db): Router {
  const router = Router();
  router.use(createPublicRoutes(db));
  router.use(createAdminRoutes(db));
  return router;
}

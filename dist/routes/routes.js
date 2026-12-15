import { Router } from "express";
import { createAdminRoutes } from "./admin.js";
import { createPublicRoutes } from "./public.js";
export function createRoutes(db) {
    const router = Router();
    router.use(createPublicRoutes(db));
    router.use(createAdminRoutes(db));
    return router;
}

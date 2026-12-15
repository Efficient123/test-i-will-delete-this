import { Router, type Request, type Response } from "express";
import type { Db } from "mongodb";
import {
  getArticleBySlug,
  listArticles,
} from "../services/articles.js";
import { getServerInfo } from "../services/server-info.js";

export function createPublicRoutes(db: Db): Router {
  const router = Router();

  router.get("/", async (_req: Request, res: Response) => {
    res.render("home", { server: await getServerInfo(db) });
  });

  router.get("/serverinfo", async (_req: Request, res: Response) => {
    res.render("serverinfo", { server: await getServerInfo(db) });
  });

  router.get("/api/serverinfo", async (_req: Request, res: Response) => {
    res.json(await getServerInfo(db));
  });

  router.get("/wiki", async (_req: Request, res: Response) => {
    res.render("wiki/index", { articles: await listArticles(db) });
  });

  router.get("/wiki/:slug", async (req: Request, res: Response) => {
    const slug = req.params.slug;
    const article =
      typeof slug === "string" ? await getArticleBySlug(db, slug) : null;
    if (!article) {
      res.status(404).render("not-found");
      return;
    }

    res.render("wiki/article", { article });
  });

  return router;
}

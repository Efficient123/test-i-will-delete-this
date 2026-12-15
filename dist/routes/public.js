import { Router } from "express";
import { getArticleBySlug, listArticles, } from "../services/articles.js";
import { getServerInfo } from "../services/server-info.js";
export function createPublicRoutes(db) {
    const router = Router();
    router.get("/", async (_req, res) => {
        res.render("home", { server: await getServerInfo(db) });
    });
    router.get("/serverinfo", async (_req, res) => {
        res.render("serverinfo", { server: await getServerInfo(db) });
    });
    router.get("/api/serverinfo", async (_req, res) => {
        res.json(await getServerInfo(db));
    });
    router.get("/wiki", async (_req, res) => {
        res.render("wiki/index", { articles: await listArticles(db) });
    });
    router.get("/wiki/:slug", async (req, res) => {
        const slug = req.params.slug;
        const article = typeof slug === "string" ? await getArticleBySlug(db, slug) : null;
        if (!article) {
            res.status(404).render("not-found");
            return;
        }
        res.render("wiki/article", { article });
    });
    return router;
}

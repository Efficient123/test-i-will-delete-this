import { Router } from "express";
import { createArticle, deleteArticle, getArticleById, updateArticle, } from "../services/articles.js";
import { validateArticle } from "../services/validation.js";
function formValues(body) {
    return {
        title: typeof body?.title === "string" ? body.title.trim() : "",
        content: typeof body?.content === "string" ? body.content.trim() : "",
    };
}
function renderArticleForm(res, article, error, isEditing, status = 200, articleId) {
    res.status(status).render("admin/article-form", {
        article,
        error,
        isEditing,
        articleId,
    });
}
function articleIdFromRequest(req) {
    const id = req.params.id;
    return typeof id === "string" ? id : null;
}
export function createAdminArticleRoutes(db) {
    const router = Router();
    router.get("/admin/articles/new", (_req, res) => {
        renderArticleForm(res, { title: "", content: "" }, null, false);
    });
    router.post("/admin/articles", async (req, res) => {
        const article = formValues(req.body);
        const error = validateArticle(article);
        if (error) {
            renderArticleForm(res, article, error, false, 400);
            return;
        }
        await createArticle(db, article);
        res.redirect("/admin/panel?notice=article-created");
    });
    router.get("/admin/articles/:id/edit", async (req, res) => {
        const id = articleIdFromRequest(req);
        const article = id ? await getArticleById(db, id) : null;
        if (!article) {
            res.status(404).send("Article not found.");
            return;
        }
        renderArticleForm(res, article, null, true, 200, article.id);
    });
    router.post("/admin/articles/:id/edit", async (req, res) => {
        const article = formValues(req.body);
        const error = validateArticle(article);
        if (error) {
            renderArticleForm(res, article, error, true, 400, articleIdFromRequest(req) ?? undefined);
            return;
        }
        const id = articleIdFromRequest(req);
        const updated = id ? await updateArticle(db, id, article) : false;
        if (!updated) {
            res.status(404).send("Article not found.");
            return;
        }
        res.redirect("/admin/panel?notice=article-updated");
    });
    router.post("/admin/articles/:id/delete", async (req, res) => {
        const id = articleIdFromRequest(req);
        const deleted = id ? await deleteArticle(db, id) : false;
        if (!deleted) {
            res.status(404).send("Article not found.");
            return;
        }
        res.redirect("/admin/panel?notice=article-deleted");
    });
    return router;
}

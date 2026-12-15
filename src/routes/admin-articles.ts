import { Router, type Request, type Response } from "express";
import {
  createArticle,
  deleteArticle,
  getArticleById,
  updateArticle,
  type ArticleInput,
} from "../services/articles.js";
import { validateArticle } from "../services/validation.js";
import type { Db } from "mongodb";

function formValues(body: Request["body"]): ArticleInput {
  return {
    title: typeof body?.title === "string" ? body.title.trim() : "",
    content: typeof body?.content === "string" ? body.content.trim() : "",
  };
}

function renderArticleForm(
  res: Response,
  article: ArticleInput,
  error: string | null,
  isEditing: boolean,
  status = 200,
  articleId?: string
): void {
  res.status(status).render("admin/article-form", {
    article,
    error,
    isEditing,
    articleId,
  });
}

function articleIdFromRequest(req: Request): string | null {
  const id = req.params.id;
  return typeof id === "string" ? id : null;
}

export function createAdminArticleRoutes(db: Db): Router {
  const router = Router();

  router.get("/admin/articles/new", (_req: Request, res: Response) => {
    renderArticleForm(res, { title: "", content: "" }, null, false);
  });

  router.post("/admin/articles", async (req: Request, res: Response) => {
    const article = formValues(req.body);
    const error = validateArticle(article);
    if (error) {
      renderArticleForm(res, article, error, false, 400);
      return;
    }

    await createArticle(db, article);
    res.redirect("/admin/panel?notice=article-created");
  });

  router.get(
    "/admin/articles/:id/edit",
    async (req: Request, res: Response) => {
      const id = articleIdFromRequest(req);
      const article = id ? await getArticleById(db, id) : null;
      if (!article) {
        res.status(404).send("Article not found.");
        return;
      }

      renderArticleForm(res, article, null, true, 200, article.id);
    }
  );

  router.post(
    "/admin/articles/:id/edit",
    async (req: Request, res: Response) => {
      const article = formValues(req.body);
      const error = validateArticle(article);
      if (error) {
        renderArticleForm(
          res,
          article,
          error,
          true,
          400,
          articleIdFromRequest(req) ?? undefined
        );
        return;
      }

      const id = articleIdFromRequest(req);
      const updated = id ? await updateArticle(db, id, article) : false;
      if (!updated) {
        res.status(404).send("Article not found.");
        return;
      }

      res.redirect("/admin/panel?notice=article-updated");
    }
  );

  router.post(
    "/admin/articles/:id/delete",
    async (req: Request, res: Response) => {
      const id = articleIdFromRequest(req);
      const deleted = id ? await deleteArticle(db, id) : false;
      if (!deleted) {
        res.status(404).send("Article not found.");
        return;
      }

      res.redirect("/admin/panel?notice=article-deleted");
    }
  );

  return router;
}

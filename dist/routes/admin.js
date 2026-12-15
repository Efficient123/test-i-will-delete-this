import { createHash, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { createAdminArticleRoutes } from "./admin-articles.js";
import { createAdminServerInfoRoutes } from "./admin-server-info.js";
import { listArticles } from "../services/articles.js";
import { getServerInfo } from "../services/server-info.js";
const notices = {
    "article-created": "Article published.",
    "article-updated": "Article changes saved.",
    "article-deleted": "Article deleted.",
    "server-updated": "Server information updated.",
};
function noticeForQuery(value) {
    if (typeof value !== "string" || !Object.hasOwn(notices, value)) {
        return null;
    }
    return notices[value];
}
export function createAdminRoutes(db) {
    const router = Router();
    router.get("/admin", (req, res) => {
        res.redirect(req.session.role === "admin" ? "/admin/panel" : "/admin/login");
    });
    router.get("/admin/login", (req, res) => {
        if (req.session.role === "admin") {
            res.redirect("/admin/panel");
            return;
        }
        res.render("admin/login", { error: null });
    });
    router.get("/admin/panel", async (req, res) => {
        const notice = noticeForQuery(req.query.notice);
        const [articles, server] = await Promise.all([
            listArticles(db),
            getServerInfo(db),
        ]);
        res.render("admin/panel", {
            articles,
            server,
            notice,
        });
    });
    router.post("/auth/verify", (req, res, next) => {
        const password = req.body?.password;
        const configuredPassword = process.env.ADMIN_PASSWORD;
        const isJsonRequest = req.is("application/json") === "application/json";
        if (typeof password !== "string" || password.length === 0) {
            if (isJsonRequest) {
                res.status(400).json({ error: "Password is required" });
                return;
            }
            res.status(400).render("admin/login", {
                error: "Enter your admin password to continue.",
            });
            return;
        }
        if (!configuredPassword) {
            if (isJsonRequest) {
                res.status(503).json({ error: "Admin access is not configured" });
                return;
            }
            res.status(503).render("admin/login", {
                error: "Admin access is not configured yet.",
            });
            return;
        }
        const submittedHash = createHash("sha256").update(password).digest();
        const configuredHash = createHash("sha256")
            .update(configuredPassword)
            .digest();
        if (!timingSafeEqual(submittedHash, configuredHash)) {
            if (isJsonRequest) {
                res.status(401).json({ error: "Invalid credentials" });
                return;
            }
            res.status(401).render("admin/login", {
                error: "That password didn't match. Try again.",
            });
            return;
        }
        req.session.regenerate((error) => {
            if (error) {
                next(error);
                return;
            }
            req.session.role = "admin";
            req.session.save((saveError) => {
                if (saveError) {
                    next(saveError);
                    return;
                }
                if (isJsonRequest) {
                    res.json({ authenticated: true });
                    return;
                }
                res.redirect("/admin/panel");
            });
        });
    });
    router.post("/auth/logout", (req, res, next) => {
        req.session.destroy((error) => {
            if (error) {
                next(error);
                return;
            }
            res.clearCookie("connect.sid", {
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
            });
            res.redirect("/admin/login");
        });
    });
    router.use(createAdminArticleRoutes(db));
    router.use(createAdminServerInfoRoutes(db));
    return router;
}

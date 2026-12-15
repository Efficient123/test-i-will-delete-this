import { Router } from "express";
import { getServerInfo, updateServerInfo, } from "../services/server-info.js";
import { validateServerInfo } from "../services/validation.js";
function formValues(body) {
    return {
        name: typeof body?.name === "string" ? body.name.trim() : "",
        address: typeof body?.address === "string" ? body.address.trim() : "",
        version: typeof body?.version === "string" ? body.version.trim() : "",
        description: typeof body?.description === "string" ? body.description.trim() : "",
    };
}
export function createAdminServerInfoRoutes(db) {
    const router = Router();
    router.get("/admin/server-info", async (_req, res) => {
        res.render("admin/server-info-form", {
            server: await getServerInfo(db),
            error: null,
        });
    });
    router.post("/admin/server-info", async (req, res) => {
        const server = formValues(req.body);
        const error = validateServerInfo(server);
        if (error) {
            res.status(400).render("admin/server-info-form", { server, error });
            return;
        }
        await updateServerInfo(db, server);
        res.redirect("/admin/panel?notice=server-updated");
    });
    return router;
}

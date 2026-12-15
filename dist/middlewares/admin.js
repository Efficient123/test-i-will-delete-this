export function adminMiddleware(req, res, next) {
    if (req.path === "/admin" || req.path === "/admin/login") {
        next();
        return;
    }
    if (req.path.startsWith("/admin/") && req.session.role !== "admin") {
        res.redirect("/admin/login");
        return;
    }
    next();
}

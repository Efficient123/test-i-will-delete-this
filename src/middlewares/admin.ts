import {
  type NextFunction,
  type Request,
  type Response,
} from "express";

export function adminMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): void {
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
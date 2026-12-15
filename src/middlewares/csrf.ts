import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  type Request,
  type Response,
  type NextFunction,
} from "express";

export function csrfMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (
    !req.path.startsWith("/admin/") &&
    req.path !== "/auth/verify" &&
    req.path !== "/auth/logout"
  ) {
    next();
    return;
  }

  if (!req.session.csrfToken) {
    req.session.csrfToken = randomBytes(32).toString("hex");
  }
  res.locals.csrfToken = req.session.csrfToken;

  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }

  if (req.is("application/json") === "application/json") {
    next();
    return;
  }

  const submittedToken: unknown = req.body?._csrf;
  const expectedBuffer = Buffer.from(req.session.csrfToken);
  const submittedBuffer =
    typeof submittedToken === "string" ? Buffer.from(submittedToken) : null;
  if (
    !submittedBuffer ||
    submittedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(
      submittedBuffer,
      expectedBuffer
    )
  ) {
    res.status(403).send("Invalid or missing security token.");
    return;
  }

  next();
}

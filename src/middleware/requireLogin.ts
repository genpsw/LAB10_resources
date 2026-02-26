import { Request, Response, NextFunction } from "express";

// Step 4: Protect routes with middleware
export function requireLogin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    // not logged in -> send back to login page
    return res.redirect("/");
  }
  next();
}

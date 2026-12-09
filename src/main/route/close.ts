import express from "express";
import authenticateApp from "@/middleware/authenticate/app";
import authenticateUser from "@/middleware/authenticate/user";
import authorizeRole from "@/middleware/authorize/role";
import redirect from "@/middleware/redirect";

export default function close(app: express.Application) {
    app.use("/api", authenticateUser, authorizeRole, redirect);
    app.use("/app", authenticateApp, authorizeRole, redirect);
}

import express from "express";
import { sessionAuthenticationStrategy } from "@/service/authentication/instances";

export default async (request: express.Request, response: express.Response, next: express.NextFunction) => {
    const isAuthenticated: boolean = await sessionAuthenticationStrategy.authenticate(request);
    if (!isAuthenticated) {
        response.status(403).send();
        return;
    }
    next();
}
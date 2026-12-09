import express from "express";
import { appAuthenticationStrategy } from "@/service/authentication/instances";

export default async (request: express.Request, response: express.Response, next: express.NextFunction) => {
    const isAuthenticated: boolean = await appAuthenticationStrategy.authenticate(request);
    if (!isAuthenticated) {
        response.status(403).send();
        return;
    }
    next();
}
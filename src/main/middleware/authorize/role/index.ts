import express from "express";
import { authorizationStrategy } from "@/service/authorization/instances";

export default async (request: express.Request, response: express.Response, next: express.NextFunction) => {
    const isAuthorized = await authorizationStrategy.authorize(request);
    if (!isAuthorized) {
        response.status(401).send();
        return;
    }
    next();
}
import express from "express";
import { SignRefreshResult } from "@/service/sign/models";
import { appSignRefreshStrategy } from "@/service/sign/instances";

export default async (request: express.Request, response: express.Response): Promise<void> => {
    const result: SignRefreshResult = await appSignRefreshStrategy.refresh(request);
    if (result.status !== 200) {
        response.status(result.status).send();
        return;
    }
    if (!result.token) {
        response.status(500).send();
        return;
    }

    response.send(result.token);
    return;
}
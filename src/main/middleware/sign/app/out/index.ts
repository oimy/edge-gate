import express from "express";
import { SignOutResult } from "@/service/sign/models";
import { appSignOutStrategy } from "@/service/sign/instances";


export default async (request: express.Request, response: express.Response): Promise<void> => {
    const result: SignOutResult = await appSignOutStrategy.execute(request);

    response.status(result.status).send();
    return;
}
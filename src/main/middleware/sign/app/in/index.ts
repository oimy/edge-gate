import express from "express";
import { AppSign, SignInResult } from "@/service/sign/models";
import { appSignInStrategy } from "@/service/sign/instances";

export default async (request: express.Request, response: express.Response): Promise<void> => {
    const result: SignInResult<AppSign> = await appSignInStrategy.execute(request);
    if (result.status !== 200) {
        response.status(result.status).send();
        return;
    }
    if (!result.data) {
        response.status(500).send();
        return;
    }

    response.send(result.data.token);
    return;
}
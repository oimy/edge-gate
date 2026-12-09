import express from "express";
import { SignInResult, UserSign } from "@/service/sign/models";
import { userSignInStrategy } from "@/service/sign/instances";


export default async (request: express.Request, response: express.Response): Promise<void> => {
    const result: SignInResult<UserSign> = await userSignInStrategy.execute(request);
    if (result.status !== 200) {
        response.status(result.status).send();
        return;
    }
    if (!result.data) {
        response.status(500).send();
        return;
    }
    response.cookie("session", result.data.session.key, {
        expires: result.data.session.expiredAt,
        domain: ".soia.asia",
        path: "/",
        httpOnly: true,
        secure: true,
        sameSite: "lax"
    });
    response.status(200).send({name: result.data.user.name, expiredAt: result.data.session.expiredAt});
    return;
}
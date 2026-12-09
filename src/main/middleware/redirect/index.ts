import express from "express";
import { RedirectResult } from "@/service/redirect/models";
import { Readable } from "node:stream";
import { redirectStrategy } from "@/service/redirect/instances";


export default async (request: express.Request, response: express.Response) => {
    const redirectResult: RedirectResult = await redirectStrategy.redirect(request);
    if (!redirectResult.fetchResponse) {
        return response.status(redirectResult.status).send();
    }

    const fetchResponse: Response = redirectResult.fetchResponse;
    const responseBody = fetchResponse.body;
    const clientResponse = response.status(fetchResponse.status);

    if (!responseBody) {
        return clientResponse.send();
    }
    if (responseBody instanceof ReadableStream) {
        return Readable.fromWeb(responseBody as any).pipe(clientResponse);
    }
    if (typeof responseBody === "object") {
        return clientResponse.json(responseBody);
    }
    return clientResponse.send(responseBody);
}
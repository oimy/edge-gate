import winston from "winston";
import express from "express";

function isRequest(value: unknown): value is Request {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as Request).method === "string" &&
        typeof (value as Request).url === "string" &&
        typeof (value as Request).headers?.forEach === "function"
    );
}

const SPLAT = Symbol.for("splat");

const SENSITIVE_HEADERS = new Set(["authorization", "cookie", "set-cookie", "x-api-key"]);

export const expandFetchRequestFormat = winston.format((info) => {
    const target = info as Record<PropertyKey, unknown>;
    const splats = target[SPLAT];

    if (!Array.isArray(splats)) {
        return info;
    }

    const extractedRequests: Record<string, unknown>[] = [];

    const remainingSplat = splats.filter((splat) => {
        if (!isRequest(splat)) {
            return true;
        }

        const headersObj: Record<string, string> = {};
        splat.headers.forEach((v, k) => {
            const lowerKey = k.toLowerCase();
            headersObj[k] = SENSITIVE_HEADERS.has(lowerKey) ? "[REDACTED]" : v;
        });

        extractedRequests.push({
            method: splat.method,
            url: splat.url
            // headers: headersObj,
        });

        return false;
    });

    if (extractedRequests.length > 0) {
        if (remainingSplat.length > 0) {
            target[SPLAT] = remainingSplat;
        } else {
            delete target[SPLAT];
        }

        target.request =
            extractedRequests.length === 1
                ? extractedRequests[0]
                : extractedRequests;
    }

    return info;
});

function isExpressRequest(value: unknown): value is express.Request {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as express.Request).method === "string" &&
        typeof (value as express.Request).originalUrl === "string" &&
        typeof (value as express.Request).headers === "object" &&
        (value as express.Request).headers !== null &&
        "socket" in value
    );
}


export const compactExpressRequestFormat = winston.format((info) => {
    const target = info as Record<PropertyKey, unknown>;
    const splats = target[SPLAT];

    if (!Array.isArray(splats)) {
        return info;
    }

    const compacted: Record<string, unknown>[] = [];

    const remainingSplat = splats.filter((splat) => {
        if (!isExpressRequest(splat)) {
            return true;
        }

        const reqWithAuth = splat as express.Request & { authority?: unknown };

        compacted.push({
            method: splat.method,
            url: splat.url,
            originalUrl: splat.originalUrl,
            ip: splat.ip,
            ...(reqWithAuth.authority !== undefined ? {authority: reqWithAuth.authority} : {})
        });

        return false;
    });

    if (compacted.length > 0) {
        if (remainingSplat.length > 0) {
            target[SPLAT] = remainingSplat;
        } else {
            delete target[SPLAT];
        }

        target.expressRequest = compacted.length === 1 ? compacted[0] : compacted;
    }

    return info;
});
import winston from "winston";

function isResponse(value: unknown): value is Response {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as Response).status === "number" &&
        typeof (value as Response).statusText === "string" &&
        typeof (value as Response).headers?.forEach === "function"
    );
}

const SPLAT = Symbol.for("splat");

export const expandFetchResponseFormat = winston.format((info) => {
    const target = info as Record<PropertyKey, unknown>;
    const splats = target[SPLAT];

    if (!Array.isArray(splats)) {
        return info;
    }
    const extractedResponses: Record<string, unknown>[] = [];

    const remainingSplat = splats.filter((splat) => {
        if (!isResponse(splat)) {
            return true;
        }

        const headersObj: Record<string, string> = {};
        splat.headers.forEach((v, k) => {
            headersObj[k] = v;
        });

        extractedResponses.push({
            url: splat.url,
            status: splat.status,
            statusText: splat.statusText,
            ok: splat.ok,
            redirected: splat.redirected,
            type: splat.type,
        });

        return false;
    });

    if (extractedResponses.length > 0) {
        if (remainingSplat.length > 0) {
            target[SPLAT] = remainingSplat;
        } else {
            delete target[SPLAT];
        }

        target.response =
            extractedResponses.length === 1
                ? extractedResponses[0]
                : extractedResponses;
    }

    return info;
});
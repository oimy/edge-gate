import {EndpointMethod} from "@/service/endpoint/models";

export interface Path {
    server: string;
    main: string;
}

// fetch and upstream servers resolve these after the endpoint is matched,
// so such a path would reach a different endpoint than the authorized one.
const hasUnsafeSegment = (rawPath: string): boolean => {
    if (rawPath.includes("\\")) return true;

    let decodedPath: string;
    try {
        decodedPath = decodeURIComponent(rawPath);
    } catch {
        return true;
    }
    return decodedPath.split(/[\\/]/).some(segment => {
        const [segmentName] = segment.split(";");
        return segmentName === "." || segmentName === "..";
    });
};

export const parsePath = (rawPath: string): Path | null => {
    if (hasUnsafeSegment(rawPath)) return null;

    const versionIndex = rawPath.indexOf('/', 1);
    const mainIndex = rawPath.indexOf('/', versionIndex + 1);
    if (versionIndex < 0 || mainIndex < 0) return null;

    return {
        server: rawPath.substring(1, mainIndex),
        main: rawPath.substring(mainIndex + 1),
    };
};

export const parseMethod = (rawMethod: string): EndpointMethod | undefined => {
    switch (rawMethod) {
        case "GET":
            return EndpointMethod.GET;
        case "POST":
            return EndpointMethod.POST;
        case "PUT":
            return EndpointMethod.PUT;
        case "DELETE":
            return EndpointMethod.DELETE;
        case "PATCH":
            return EndpointMethod.PATCH;
        default:
            return undefined;
    }
};
import { Endpoint } from "@/service/endpoint/models";
import { EndpointSupplyStrategy } from "@/service/endpoint/supply/strategy";
import { authApiConfig } from "@/configuration/auth-api.config";
import { parseMethod } from "@/service/utils/path.util";
import log from "@/infra/logging/logger";

const GET_FETCH_OPTIONS: RequestInit = {
    method: "GET"
} as const;

export class TimeBaseEndpointSupplyStrategy implements EndpointSupplyStrategy {
    private lastCheckedTime: Date = new Date(1990, 0, 1);
    private readonly apiBaseUrl: string

    constructor(apiBaseUrl: string) {
        this.apiBaseUrl = apiBaseUrl;
    }

    async supply(): Promise<Endpoint[]> {
        const currentCheckedTime = new Date();
        const supplyParameters = {afterModifiedAt: this.lastCheckedTime.toISOString()};
        const queryString: string = new URLSearchParams(supplyParameters).toString();
        const endpointSupplyUrl = `${this.apiBaseUrl}/server/endpoints?${queryString}`;
        const fetchResponse: Response = await fetch(endpointSupplyUrl, GET_FETCH_OPTIONS);
        if (!fetchResponse.ok) {
            log.error("failed to fetch endpoints", fetchResponse);
            return [];
        }
        const endpointsJson = await fetchResponse.json();
        if (!this.isValidEndpointsType(endpointsJson)) {
            log.error("invalid data format received from api", fetchResponse.status);
            return [];
        }
        this.lastCheckedTime = currentCheckedTime;
        return endpointsJson;
    }

    private isValidEndpointsType(data: any): data is Endpoint[] {
        if (!Array.isArray(data)) {
            return false;
        }
        if (data.length === 0) {
            return true;
        }

        return data.every((item: any) => {
            if (typeof item.serverSrl !== "number") return false;
            if (typeof item.method !== "string") return false;
            const parsedMethod = parseMethod(item.method);
            if (parsedMethod === undefined) return false;
            item.method = parsedMethod;
            if (typeof item.path !== "string") return false;
            if (!Array.isArray(item.roles)) return false;
            if (item.roles.length === 0) return true;
            return typeof item.roles[0].name === "string";
        });
    }
}
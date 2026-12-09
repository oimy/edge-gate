import { ServerSupplyStrategy } from "@/service/server/supply/strategy";
import { Server } from "@/service/server/models";
import log from "@/infra/logging/logger";

const GET_FETCH_OPTIONS: RequestInit = {
    method: "GET"
} as const;

export class SimpleServerSupplyStrategy implements ServerSupplyStrategy {
    private readonly apiBaseUrl: string;

    constructor(apiBaseUrl: string) {
        this.apiBaseUrl = apiBaseUrl;
    }

    async supply(): Promise<Server[]> {
        const serverSupplyUrl = `${this.apiBaseUrl}/server/servers/all`;
        const fetchResponse: Response = await fetch(serverSupplyUrl, GET_FETCH_OPTIONS);
        if (!fetchResponse.ok) {
            log.error(`failed to fetch servers : ${fetchResponse.status}`);
            return [];
        }
        const serversJson = await fetchResponse.json();
        if (!this.isValidServersType(serversJson)) {
            log.error("invalid data format received from api");
            return [];
        }
        return serversJson;
    }

    private isValidServersType(data: any): data is Server[] {
        if (!Array.isArray(data)) {
            return false;
        }
        if (data.length === 0) {
            return true;
        }

        return data.every((item: any) => {
            if (typeof item.name !== "string") return false;
            if (typeof item.version !== "number") return false;
            return typeof item.url === "string";
        });
    }
}
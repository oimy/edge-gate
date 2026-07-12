import {ServerSupplyStrategy} from "@/service/server/supply/strategy";
import {authApiConfig} from "@/configuration/auth-api.config";
import {Server} from "@/service/server/models";

const GET_FETCH_OPTIONS: RequestInit = {
    method: "GET",
} as const;

export class SimpleServerSupplyStrategy implements ServerSupplyStrategy {
    private readonly apiBaseUrl: string = authApiConfig.baseUrl;
    private readonly accessName: string = authApiConfig.accessName;
    private readonly accessKey: string = authApiConfig.accessKey;

    async supply(): Promise<Server[]> {
        const paramMap = {
            name: this.accessName,
            key: this.accessKey,
        }
        const query: string = new URLSearchParams(paramMap).toString();
        const url = `${this.apiBaseUrl}/private/server/servers?${query}`;
        const res: Response = await fetch(url, GET_FETCH_OPTIONS);
        if (!res.ok) {
            console.error(`failed to fetch servers : ${res.status}`);
            return [];
        }
        const data = await res.json();
        if (!this.isValidServersType(data)) {
            console.error("invalid data format received from api");
            return [];
        }
        return data;
    }

    private isValidServersType(data: any): data is Server[] {
        if (!Array.isArray(data)) return false;
        if (data.length === 0) return true;

        return data.every((item: any) => {
            if (typeof item.name !== "string") return false;
            if (typeof item.version !== "number") return false;
            return typeof item.url === "string";
        });
    }

}
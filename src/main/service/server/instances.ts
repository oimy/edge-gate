import { ServerSupplyStrategy } from "@/service/server/supply/strategy";
import { SimpleServerSupplyStrategy } from "@/service/server/supply/strategies/simple.strategy";
import { authApiConfig } from "@/configuration/auth-api.config";

export const serverSupplyStrategy: ServerSupplyStrategy = new SimpleServerSupplyStrategy(authApiConfig.baseUrl);

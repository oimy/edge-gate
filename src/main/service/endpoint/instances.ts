import { RoleBaseEndpointAccessStrategy } from "@/service/endpoint/access/strategies/role-base.strategy";
import { TimeBaseEndpointSupplyStrategy } from "@/service/endpoint/supply/strategies/time-base.strategy";
import { TreeEndpointMatchStrategy } from "@/service/endpoint/match/strategies/tree.strategy";
import { EndpointAccessStrategy } from "@/service/endpoint/access/strategy";
import { EndpointSupplyStrategy } from "@/service/endpoint/supply/strategy";
import { EndpointMatchStrategy } from "@/service/endpoint/match/strategy";
import { authApiConfig } from "@/configuration/auth-api.config";

export const endpointAccessStrategy: EndpointAccessStrategy = new RoleBaseEndpointAccessStrategy();
export const endpointSupplyStrategy: EndpointSupplyStrategy = new TimeBaseEndpointSupplyStrategy(authApiConfig.baseUrl);
export const endpointMatchStrategy: EndpointMatchStrategy = new TreeEndpointMatchStrategy();
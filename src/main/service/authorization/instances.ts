import { RoleAuthorizationStrategy } from "@/service/authorization/strategies/role.strategy";
import { AuthorizationStrategy } from "@/service/authorization/strategy";

export const authorizationStrategy: AuthorizationStrategy = new RoleAuthorizationStrategy();
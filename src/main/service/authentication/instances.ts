import { AppAuthenticationStrategy } from "@/service/authentication/strategies/app.strategy";
import { SessionAuthenticationStrategy } from "@/service/authentication/strategies/session.strategy";

export const appAuthenticationStrategy = new AppAuthenticationStrategy();
export const sessionAuthenticationStrategy = new SessionAuthenticationStrategy();
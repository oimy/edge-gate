import { RedirectStrategy } from "@/service/redirect/strategy";
import { SimpleRedirectStrategy } from "@/service/redirect/strategies/simple.strategy";

export const redirectStrategy: RedirectStrategy = new SimpleRedirectStrategy();
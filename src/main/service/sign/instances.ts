import { TokenizerStrategy } from "@/service/token/strategy";
import { TokenPayload } from "@/service/token/models";
import { JsonWebTokenizerStrategy } from "@/service/token/strategies/json-web.strategy";
import { SignInStrategy, SignOutStrategy, SignRefreshStrategy } from "@/service/sign/strategy";
import { AppSign, UserSign } from "@/service/sign/models";
import AppSigninStrategy from "@/service/sign/strategies/app-in.strategy";
import { authApiConfig } from "@/configuration/auth-api.config";
import { jsonWebTokenConfig } from "@/configuration/json-web.config";
import AppSignOutStrategy from "@/service/sign/strategies/app-out.strategy";
import AppSignRefreshStrategy from "@/service/sign/strategies/app-refresh.strategy";
import UserSignInStrategy from "@/service/sign/strategies/user-in.strategy";
import UserSignOutStrategy from "@/service/sign/strategies/user-out.strategy";

export const jsonWebTokenizer: TokenizerStrategy<TokenPayload> = new JsonWebTokenizerStrategy(
    "HS256",
    "edge"
);
export const appSignInStrategy: SignInStrategy<AppSign> = new AppSigninStrategy(
    authApiConfig.baseUrl,
    60 * 60 * 24 * 10,
    60 * 60 * 24,
    jsonWebTokenizer,
    jsonWebTokenConfig.secrets[0]
);
export const appSignOutStrategy: SignOutStrategy = new AppSignOutStrategy();
export const appSignRefreshStrategy: SignRefreshStrategy = new AppSignRefreshStrategy(
    60 * 60 * 24,
    jsonWebTokenizer,
    jsonWebTokenConfig.secrets[0]
);

export const userSignInStrategy: SignInStrategy<UserSign> = new UserSignInStrategy();
export const userSignOutStrategy: SignOutStrategy = new UserSignOutStrategy();
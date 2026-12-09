import { TokenizerStrategy } from "@/service/token/strategy";
import { TokenPayload } from "@/service/token/models";
import jwt, { Algorithm, SignOptions, VerifyOptions } from "jsonwebtoken";

export class JsonWebTokenizerStrategy implements TokenizerStrategy<TokenPayload> {
    algorithm: Algorithm;
    issuer: string;

    constructor(algorithm: Algorithm, issuer: string) {
        this.algorithm = algorithm;
        this.issuer = issuer;
    }

    sign(payload: TokenPayload, kid: string, secret: string, expiredSecond: number, audience: string): string {
        const options: SignOptions = {
            expiresIn: expiredSecond,
            audience: audience,
            keyid: kid,
            issuer: this.issuer,
            algorithm: this.algorithm,
        }

        return jwt.sign(payload, secret, options)
    }

    verify(token: string, secrets: string[], audience: string): TokenPayload {
        const options: VerifyOptions = {
            algorithms: [this.algorithm],
            issuer: this.issuer,
            audience,
        };

        let lastError: unknown;
        for (const secret of secrets) {
            try {
                const decoded = jwt.verify(token, secret, options);
                if (typeof decoded === "object" && decoded !== null) {
                    return decoded as TokenPayload;
                }
            } catch (err) {
                lastError = err;
            }
        }

        throw lastError instanceof Error ? lastError : new Error("Invalid JWT");
    }

}
export interface TokenizerStrategy<T extends object> {

    sign(payload: T, kid: string, secret: string, expiredSecond: number, audience: string): string;

    verify(token: string, secrets: string[], audience: string): T;

}
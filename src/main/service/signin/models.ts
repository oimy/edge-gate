export interface ValidateResult {
    status: number;
}

export interface SignedUser {
    srl: number;
    id: string;
    sessionKey: string;
    expiredAt: Date;
}

export interface SigninResult {
    status: number;
    user?: SignedUser;
}

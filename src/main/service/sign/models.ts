export interface Authority {
    uuid: string;
    name: string;
    roleSrls: number[];
}

export interface Session {
    key: string;
    expiredAt: Date;
}

export interface User extends Authority {
}

export interface UserSign {
    session: Session;
    user: User;
}

export interface App extends Authority {
}

export interface Token {
    refresh: string;
    access: string;
}

export interface AppSign {
    app: App;
    token: Token;
}

export interface SignInResult<T> {
    status: number;
    data?: T;
}

export interface SessionRedisBody {
    uuid: string;
    name: string;
    roleSrls: number[];
}

export interface SignOutResult {
    status: number;
}

export interface SignRefreshResult {
    status: number;
    token?: string;
}
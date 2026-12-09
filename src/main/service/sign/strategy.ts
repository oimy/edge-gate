import express from "express";
import { SignInResult, SignOutResult, SignRefreshResult } from "./models";


export interface SignInStrategy<T> {
    execute(request: express.Request): Promise<SignInResult<T>>;
}

export interface SignOutStrategy {
    execute(request: express.Request): Promise<SignOutResult>;
}

export interface SignRefreshStrategy {
    refresh(request: express.Request): Promise<SignRefreshResult>;
}
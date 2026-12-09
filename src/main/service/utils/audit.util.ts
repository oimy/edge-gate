import express from "express";
import { v1 as uuidv1 } from "uuid";

export const getIpAuditor = (request: express.Request): string | null => {
    const requesterIp = request.ip;
    if (!requesterIp) {
        return null;
    }
    const nodeIpBytes: number[] = request.ip.split('.').map(Number);
    return uuidv1({node: Uint8Array.from([...nodeIpBytes, 0, 0])})
};
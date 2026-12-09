import { Authority } from "@/service/sign/models";

declare global {
    namespace Express {
        interface Request {
            authority?: Authority;
        }
    }
}
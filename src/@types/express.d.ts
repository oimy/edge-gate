import {SignedUser} from "@/service/signin/models";

console.log("hello")

declare global {
    namespace Express {
        interface Request {
            user?: SignedUser;
        }
    }
}
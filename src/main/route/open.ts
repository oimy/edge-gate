import express from "express";
import signUserIn from "../middleware/sign/user/in";
import signUserOut from "../middleware/sign/user/out";
import signAppIn from "../middleware/sign/app/in";
import signAppOut from "../middleware/sign/app/out";
import signAppRefresh from "../middleware/sign/app/refresh";
import service from "@/service";


export default function open(app: express.Application) {
    app.get("/healthz", (_req, res) => {
        res.status(200).send("ok");
    });

    app.post("/edge/sign/user/in", signUserIn);
    app.post("/edge/sign/user/out", signUserOut);
    app.post("/edge/sign/app/in", signAppIn);
    app.post("/edge/sign/app/out", signAppOut);
    app.post("/edge/sign/app/refresh", signAppRefresh);
    app.put("/edge/init", service.initialize);
}

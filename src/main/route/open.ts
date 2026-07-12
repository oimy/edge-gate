import express from "express";
import signin from "../service/signin";
import service from "@/service";


export default function open(app: express.Application) {
    app.post("/edge/auth/signin", signin);
    app.put("/edge/init", service.initialize)
}

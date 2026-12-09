#!/usr/bin/env node
/// <reference path="@types/express.d.ts" />

import { initEnv } from "@/infra/env";

initEnv();


import start from "./main/server";
import log from "@/infra/logging/logger";

start()
    .then(() => {
        log.info("[server] started")
    })
    .catch((err) => {
        log.error(err);
        process.exit(1);
    });
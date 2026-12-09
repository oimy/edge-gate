import winston from "winston";
import { ecsFormat } from "@elastic/ecs-winston-format";
import { LogstashTcpTransport } from "@/infra/logging/logstash";
import { expandFetchResponseFormat } from "@/infra/logging/response";
import { compactExpressRequestFormat, expandFetchRequestFormat } from "@/infra/logging/request";


const log = winston.createLogger({
    level: "debug",
    format: winston.format.combine(
        expandFetchResponseFormat(),
        expandFetchRequestFormat(),
        compactExpressRequestFormat(),
        ecsFormat({convertReqRes: false})
    ),
    transports: [
        new winston.transports.Console(),
        new LogstashTcpTransport()
    ]
});

export default log;
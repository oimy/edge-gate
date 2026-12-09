import Transport from "winston-transport";
import net from "net";
import { logstashConfig } from "@/configuration/logstash.config";

export class LogstashTcpTransport extends Transport {
    private client: net.Socket | null = null;
    private isConnecting: boolean = false;

    constructor(opts?: Transport.TransportStreamOptions) {
        super(opts);
        this.connect();
    }

    private connect() {
        if (this.isConnecting) return;
        this.isConnecting = true;

        if (this.client) {
            this.client.removeAllListeners();
            this.client.destroy();
        }

        const host = logstashConfig.host;
        const port = parseInt(logstashConfig.port, 10);
        this.client = net.connect({host, port}, () => {
            this.isConnecting = false;
        });

        this.client.on("error", (err) => {
            this.handleReconnect();
        });

        this.client.on("close", () => {
            this.handleReconnect();
        });
    }

    private handleReconnect() {
        this.isConnecting = false;
        if (this.client) {
            this.client.removeAllListeners();
            this.client.destroy();
            this.client = null;
        }
        setTimeout(() => this.connect(), 5000);
    }

    log(info: any, callback: () => void) {
        if (this.emit) {
            setImmediate(() => this.emit("logged", info));
        }
        if (this.client && !this.client.destroyed && !this.isConnecting) {
            this.client.write(`${JSON.stringify(info)}\n`);
        }
        callback();
    }
}
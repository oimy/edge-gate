import { Server } from "@/service/server/models";
import log from "@/infra/logging/logger";
import { redirectStrategy } from "@/service/redirect/instances";
import { serverSupplyStrategy } from "@/service/server/instances";


export default async () => {
    const servers: Server[] = await serverSupplyStrategy.supply();
    log.debug("[service] servers are fetched from api : " + servers.length);
    servers.forEach((server) => redirectStrategy.upsertServer(server));
};
import log from "@/infra/logging/logger";
import endpoint from "@/service/endpoint";
import authorization from "@/service/authorization";
import redirect from "@/service/redirect";

type Initializable = () => Promise<void>;

const initializables: Initializable[] = [
    endpoint,
    redirect,
    authorization
];

const initializeServices = async () => {
    log.debug("[service] initializing...")
    for (const initializable of initializables) {
        await initializable();
    }
    log.debug("[service] initialized")
};

export default {
    initialize: initializeServices,
};
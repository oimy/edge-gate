import {Endpoint, EndpointMethod} from "@/service/endpoint/models";


export interface EndpointAccessStrategy {

    verify(serverSrl: number, method: EndpointMethod, path: string, roleSrls: number[]): boolean;

    upsertEndpoint(endpoint: Endpoint): void;

    upsertEndpoints(endpoints: Endpoint[]): void;

}
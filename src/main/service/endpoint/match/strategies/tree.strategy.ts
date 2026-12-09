import {EndpointMatchStrategy} from "@/service/endpoint/match/strategy";
import {Endpoint, EndpointMethod} from "../../models";

class PathNode {
    children: Map<string, PathNode> = new Map();
    hasVariable: boolean = false;
    endpoint: Endpoint | undefined = undefined;
}

class PathTree {
    private nodes: PathNode[] = new Array<PathNode>(8);

    getPath(index: number): PathNode | undefined {
        return this.nodes[index];
    }

    setPath(index: number, path: PathNode): PathNode {
        this.nodes[index] = path;
        return path;
    }
}

const VARIABLE_PATH_PLACEHOLDER = "@var";

export class TreeEndpointMatchStrategy implements EndpointMatchStrategy {
    private trees: PathTree[] = new Array<PathTree>();

    match(serverSrl: number, method: EndpointMethod, path: string): Endpoint | undefined {
        const pathParts: string[] = path.replace(/^\/+/, '').split('/');
        if (pathParts.length === 0 || pathParts.some(part => !part)) {
            return undefined;
        }

        const pathTree: PathTree | undefined = this.trees[serverSrl];
        if (!pathTree) {
            return undefined;
        }
        let currentNode: PathNode | undefined = pathTree.getPath(method);
        if (!currentNode) {
            return undefined;
        }
        for (const part of pathParts) {
            const childNode: PathNode | undefined = currentNode.children.get(part);
            if (childNode) {
                currentNode = childNode;
                continue;
            }
            if (currentNode.hasVariable) {
                currentNode = currentNode.children.get(VARIABLE_PATH_PLACEHOLDER);
                if (!currentNode) {
                    return undefined;
                }
                continue;
            }
            return undefined;
        }
        return currentNode.endpoint;
    }

    upsertEndpoint(endpoint: Endpoint): void {
        const pathParts: string[] = endpoint.path.replace(/^\/+/, '').split('/');
        if (pathParts.length === 0 || pathParts.some(part => !part)) {
            return;
        }
        if (this.trees.length <= endpoint.serverSrl) {
            for (let serverIndex = this.trees.length; serverIndex <= endpoint.serverSrl; serverIndex++) {
                this.trees.push(new PathTree());
            }
        }
        const pathTree: PathTree = this.trees[endpoint.serverSrl];
        let currentNode: PathNode = pathTree.getPath(endpoint.method) ?? (pathTree.setPath(endpoint.method, new PathNode()));
        for (const part of pathParts) {
            let childNode: PathNode | undefined = currentNode.children.get(part);
            let partName = part;
            if (part.startsWith(":")) {
                currentNode.hasVariable = true;
                partName = VARIABLE_PATH_PLACEHOLDER;
                childNode = currentNode.children.get(VARIABLE_PATH_PLACEHOLDER);
            }
            if (!childNode) {
                childNode = new PathNode();
                currentNode.children.set(partName, childNode);
            }
            currentNode = childNode;
        }
        currentNode.endpoint = endpoint;
    }
}
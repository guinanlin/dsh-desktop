import type { TypertGatewayWireStream } from '@deepseek-ai/dsh-api-gateway';
import { type DshFetchInit, type RemoteDshMux } from '@owndsh/remote-core';
import { type WorkspaceCatalog } from './dsh-policy.js';
type Peer = Parameters<TypertGatewayWireStream['open']>[3];
type Diagnostic = (endpoint: string, kind: 'item' | 'snapshot' | 'event', bytes: number) => void;
export declare class DshStreamMux implements RemoteDshMux {
    private readonly gateway;
    private readonly peer;
    private readonly catalog;
    private readonly signal;
    private readonly onClose;
    private readonly onLargeMessage?;
    private readonly streams;
    private readonly output;
    private readonly denials;
    private pendingBytes;
    private transfer;
    private wake;
    private closed;
    readonly messages: AsyncGenerator<string, any, any>;
    constructor(gateway: TypertGatewayWireStream, peer: Peer, catalog: WorkspaceCatalog, signal: AbortSignal, onClose: () => void, onLargeMessage?: Diagnostic | undefined);
    fetchTransfer(path: URL, init: DshFetchInit): Response;
    send(text: string): Promise<void>;
    readonly close: () => void;
    private stop;
    private open;
    private serve;
    private sendTransfer;
    private fail;
    private write;
    private read;
}
export {};
//# sourceMappingURL=dsh-stream-mux.d.ts.map
/**
 * [INPUT]: 依赖 Remote control/relay frame parser、WebSocket-like carrier 和当前 Host 认证状态。
 * [OUTPUT]: 对外提供双角色 connection 状态机、hello.ack 就绪等待、旧 socket 代次隔离与撤权边界。
 * [POS]: bundle/remote 的传输适配层；不创建业务 provider，不读取 Typert connection。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { type RemoteConnectionState, type RemoteControlFrame, type RemoteRelayFrame } from '@owndsh/contracts';
export interface RemoteSocketLike {
    send(data: string): void | Promise<void>;
    close(code?: number, reason?: string): void;
    addEventListener(type: 'message' | 'close' | 'error', listener: (event: {
        readonly data?: unknown;
    }) => void): void;
}
export interface RemoteSocketFactory {
    open(url: string, accessToken: string, signal: AbortSignal): Promise<RemoteSocketLike>;
}
export interface RemoteConnectionListener {
    onFrame?(frame: RemoteControlFrame): void;
    onRelay?(frame: RemoteRelayFrame): void;
    onState?(state: RemoteConnectionState): void;
    onDeviceRevoked?(): void;
}
export interface RemoteHostIdentity {
    readonly deviceId: string;
    readonly role?: 'host' | 'controller';
    readonly publicKey?: string;
    readonly capabilities: readonly ('remote.connect' | 'host.describe')[];
}
export declare class RemoteServerConnection {
    private readonly listener;
    private state;
    private socket;
    private revocationNotified;
    private generation;
    private pendingReady;
    constructor(listener?: RemoteConnectionListener);
    currentState(): RemoteConnectionState;
    connect(url: string, accessToken: string, factory: RemoteSocketFactory, signal: AbortSignal, identity?: RemoteHostIdentity): Promise<void>;
    send(frame: RemoteControlFrame): void;
    sendPresence(state: 'READY' | 'REFRESHING' | 'SIGNED_OUT' | 'REVOKED', capabilities: readonly ('remote.connect' | 'host.describe')[], remoteEnabled: boolean, lastSeenAt?: number): void;
    sendRelay(frame: RemoteRelayFrame): void | Promise<void>;
    close(code?: number, reason?: string): void;
    resetAfterExplicitRecovery(): void;
    private receive;
    private transition;
}
//# sourceMappingURL=server-connection.d.ts.map
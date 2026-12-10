/**
 * [INPUT]: 依赖 EnterprisePlatformService 状态/短期 carrier 会话、HostBridge、RemoteSocketFactory 与 Remote URL 派生。
 * [OUTPUT]: 对外提供登录状态驱动的 Remote presence runtime、Host hello/connect.accept、撤权清理和 heartbeat。
 * [POS]: bundle/remote 的生命周期组合器，连接核心与业务 bridge 解耦。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { EnterprisePlatformService } from '@owndsh/platform-client';
import type { Context } from '@deepseek-ai/cordis';
import { type HostBridge } from './host-bridge.js';
import { type RemoteSocketFactory } from './server-connection.js';
type RemotePlatform = Pick<EnterprisePlatformService, 'status' | 'subscribe' | 'remoteSession' | 'markDeviceRevoked'>;
export declare class RemoteRuntime {
    private readonly platform;
    private readonly logger;
    private readonly bridge;
    private readonly connection;
    private readonly socketFactory;
    private readonly identity;
    private disposeStatus;
    private heartbeat;
    private abort;
    private revocationLatched;
    constructor(platform: RemotePlatform, logger: Context['logger'], bridge?: HostBridge | undefined, options?: {
        readonly socketFactory?: RemoteSocketFactory;
        readonly publicKey?: string;
        readonly remoteEnabled?: boolean;
    });
    start(): void;
    dispose(): void;
    private openCarrier;
    private stopHeartbeat;
}
export {};
//# sourceMappingURL=remote-runtime.d.ts.map
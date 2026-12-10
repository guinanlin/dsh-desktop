/**
 * [INPUT]: 依赖员工本人设备目录、逐页 RemoteDshLink 和平台账号生命周期。
 * [OUTPUT]: 提供固定设备的远端 view 登记、代次隔离、手动重连及有界回收。
 * [POS]: remote 页面与加密连接的唯一所有者；刷新产生新 view，旧请求不会改绑新连接。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { EnterprisePlatformService } from '@owndsh/platform-client';
import type { RemoteWorkspaceRuntime, RemoteDshLink } from './workspace-runtime.js';
import type { RemoteViewMetadata } from './view-bootstrap.js';
export declare const REMOTE_VIEW_PREFIX = "/enterprise/remote/views/";
export declare const REMOTE_LOCAL_PREFIX = "/enterprise/api/v1/local/remote";
export interface RemoteView {
    readonly metadata: RemoteViewMetadata;
    readonly link: RemoteDshLink;
    readonly owner: string;
    served: boolean;
    touchedAt: number;
}
type ViewPlatform = Pick<EnterprisePlatformService, 'status' | 'bootstrap' | 'subscribe'>;
export declare class RemoteViewRegistry {
    private readonly runtime;
    private readonly platform;
    private readonly mount;
    private readonly views;
    private readonly pending;
    private readonly mounts;
    private readonly reconnecting;
    private readonly unsubscribe;
    private readonly timer;
    private disposed;
    constructor(runtime: RemoteWorkspaceRuntime, platform: ViewPlatform, mount: (view: RemoteView) => () => void);
    get(id: string): RemoteView | undefined;
    create(deviceId: string, signal: AbortSignal): Promise<RemoteView>;
    reconnect(id: string, signal: AbortSignal): Promise<RemoteView>;
    private open;
    close(id: string): void;
    dispose(): void;
    private owner;
    private collect;
}
export {};
//# sourceMappingURL=view-registry.d.ts.map
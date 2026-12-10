/**
 * [INPUT]: 依赖官方 Connection 的 owner admission、回环同源门禁、平台状态、远端 runtime 与 view registry。
 * [OUTPUT]: 提供员工本机远控开关、设备选择、页面创建与重连；连接占用只返回固定 409 错误码。
 * [POS]: remote 的浏览器控制边界；凭据只留 Host，页面只能选择设备，不能提供代理地址或协议正文。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { HostConnectionService } from '@deepseek-ai/dsh-client-connection';
import type { WebServerRoutePort, EnterprisePlatformService } from '@owndsh/platform-client';
import type { RemoteWorkspaceRuntime } from './workspace-runtime.js';
import { type RemoteViewRegistry } from './view-registry.js';
export interface RemoteLocalContext {
    readonly webServer: WebServerRoutePort;
    readonly connection: Pick<HostConnectionService, 'admit'>;
}
export declare function remoteRequestRejection(ctx: RemoteLocalContext, request: IncomingMessage): number | undefined;
export declare function writeRemoteJson(response: ServerResponse, status: number, body: unknown): void;
export declare function mountRemoteLocalApi(ctx: RemoteLocalContext, platform: Pick<EnterprisePlatformService, 'status'>, runtime: RemoteWorkspaceRuntime, views: RemoteViewRegistry, host: {
    enabled(): boolean;
    setEnabled(enabled: boolean): Promise<void>;
}): () => void;
//# sourceMappingURL=local-remote-api.d.ts.map
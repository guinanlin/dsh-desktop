/**
 * [INPUT]: 依赖逐页 view registry、官方本机页面 assembly 与 owner admission、远端加密 HTTP/mux carrier。
 * [OUTPUT]: 提供固定 authority 的原生 UI document、显式本机静态资源路由和远端业务 HTTP/WS 路由。
 * [POS]: remote 的页面传输适配器；本机只供应页面代码和启动元数据，未知业务不会回落到本机。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { WebRoute, WebUpgradeRoute } from '@deepseek-ai/dsh-host-webserver';
import { type RemoteLocalContext } from './local-remote-api.js';
import { type RemoteView, type RemoteViewRegistry } from './view-registry.js';
export interface RemoteViewContext extends RemoteLocalContext {
    readonly webServer: RemoteLocalContext['webServer'] & {
        getOrigin(): string;
        register(route: WebRoute): () => void;
        registerUpgrade(route: WebUpgradeRoute): () => void;
    };
}
export declare function mountRemoteViewHttp(ctx: RemoteViewContext, views: RemoteViewRegistry): () => void;
export declare function mountRemoteViewMux(ctx: RemoteViewContext, view: RemoteView): () => void;
//# sourceMappingURL=view-mount.d.ts.map
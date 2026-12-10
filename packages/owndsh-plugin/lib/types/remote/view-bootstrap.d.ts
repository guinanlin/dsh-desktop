/**
 * [INPUT]: 依赖固定远端设备的非秘密页面元数据，以及浏览器原生 Storage 与 storage event。
 * [OUTPUT]: 提供官方脚本执行前的远端页面标识和按设备隔离的 localStorage/sessionStorage 引导。
 * [POS]: remote 的浏览器兼容接缝；仅作用于当前远端 document，不修改 Storage.prototype 或本机页面。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
export interface RemoteViewMetadata {
    readonly viewId: string;
    readonly deviceId: string;
    readonly name: string;
    readonly authority: string;
    readonly localUrl: string;
    readonly stateUrl: string;
    readonly reconnectUrl: string;
}
export declare function remoteViewBootstrapScript(metadata: RemoteViewMetadata): string;
//# sourceMappingURL=view-bootstrap.d.ts.map
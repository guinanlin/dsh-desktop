export interface WorkspaceCatalog {
    list(): readonly {
        readonly id: string;
        readonly path: string;
        readonly sessionIds: readonly string[];
    }[];
}
export declare const DSH_UNARY_ENDPOINTS: Set<string>;
export declare const DSH_STREAM_ENDPOINTS: Set<string>;
export declare function authorizeFilePayload(catalog: WorkspaceCatalog, payload: unknown): Promise<void>;
/** 搜索没有调用方路径：官方服务仅在已授权会话的 workspace root 执行 rg。 */
export declare function authorizeSearchPayload(catalog: WorkspaceCatalog, payload: unknown): Promise<void>;
export declare function authorizeOfficePayload(catalog: WorkspaceCatalog, payload: unknown): Promise<void>;
export declare function authorizeMedia(catalog: WorkspaceCatalog, path: string): Promise<void>;
export { dshPath } from '@owndsh/remote-core';
//# sourceMappingURL=dsh-policy.d.ts.map
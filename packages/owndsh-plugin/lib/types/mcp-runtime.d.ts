import type { Context } from '@deepseek-ai/cordis';
import type { CredentialProvider } from '@deepseek-ai/dsh-credentials';
import { type EnterprisePlatformService, type WebServerRoutePort } from '@owndsh/platform-client';
import { type McpExposureInput } from './mcp-tools.js';
declare module '@deepseek-ai/cordis' {
    interface Events {
        'loader/volatile-update'(paths: readonly (readonly string[])[]): void;
    }
}
type LiveValue<T> = T | {
    get(): T;
};
interface LocalExposureConfig {
    readonly exposure?: McpExposureInput | undefined;
    readonly toolExposure?: Readonly<Record<string, McpExposureInput>> | undefined;
}
interface McpLocalSettings {
    readonly desiredConnected?: Record<string, boolean>;
    readonly exposure?: McpExposureInput | undefined;
    readonly toolExposure?: Readonly<Record<string, McpExposureInput>> | undefined;
    readonly servers?: Readonly<Record<string, LocalExposureConfig>> | undefined;
}
interface McpRuntimeConfig {
    readonly mcp?: LiveValue<McpLocalSettings>;
}
/** 拉取公共 assignments 并调和官方 client；平台失效和用户动作按租约管理连接。 */
export declare function mountMcpRuntime(ctx: Context & {
    webServer: WebServerRoutePort;
}, platform: Pick<EnterprisePlatformService, 'request' | 'status' | 'subscribe' | 'bootstrap'>, credentials: CredentialProvider, config?: McpRuntimeConfig): void;
export {};
//# sourceMappingURL=mcp-runtime.d.ts.map
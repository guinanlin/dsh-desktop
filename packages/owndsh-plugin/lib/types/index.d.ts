/**
 * [INPUT]: 依赖 Cordis/Schemastery、Harness credentials/LLM/pluginManager/inventory/skills/connection/typertGateway/workspaceRegistry/systemPrompt、官方运行时身份与企业业务模块；inventory 仅供 Remote 本机能力读取
 * [OUTPUT]: 提供 Web/Desktop bundle apply、本机市场与认证、模型/MCP/技能组合，以及默认关闭的远端 Host 和逐页 DSH 工作区控制入口
 * [POS]: bundle 的唯一 Host Loader 入口，组合平台认证、官方企业模型、隔离 skill provider 与官方插件市场；官方 market 只访问 loopback 代理，MCP 连接由独立 Cordis fiber 隔离并可撤销
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { Context } from '@deepseek-ai/cordis';
import type { CredentialProvider } from '@deepseek-ai/dsh-credentials';
import type { SettingsForms } from '@deepseek-ai/dsh-settings';
import type { PluginInventoryGateway } from '@deepseek-ai/dsh-host-plugin-inventory';
import type { PluginManager } from '@deepseek-ai/dsh-plugin-manager';
import type PluginMarket from '@deepseek-ai/dsh-plugin-market';
import { type LlmRuntime } from '@deepseek-ai/dsh-llm';
import z from '@deepseek-ai/schemastery';
import { EnterprisePlatformService, type WebServerRoutePort } from '@owndsh/platform-client';
import type { ToolRuntime } from '@deepseek-ai/dsh-tools';
import type { McpExposureInput } from './mcp-pi-search.js';
import { type RemoteWorkspaceContext } from './remote/workspace-runtime.js';
import { type RemoteViewContext } from './remote/view-mount.js';
export declare const name = "owndsh";
export declare const inject: string[];
export interface Config {
    /** 可选安装默认值；用户可在欢迎页写入 Harness 官方 settings。 */
    readonly baseUrl?: string;
    readonly remote: {
        readonly enabled: boolean;
    };
    /** MCP 用户连接偏好；通过 Harness 官方 settings forms 持久化。 */
    readonly mcp: {
        readonly desiredConnected: Record<string, boolean>;
        readonly exposure: McpExposureInput | undefined;
        readonly toolExposure: Record<string, McpExposureInput>;
        readonly servers: Record<string, {
            readonly exposure: McpExposureInput | undefined;
            readonly toolExposure: Record<string, McpExposureInput>;
        }>;
    };
    readonly requestTimeoutMs: number;
    readonly disposeTimeoutMs: number;
}
export declare const Config: z<Config>;
type EnterpriseHostContext = Context & RemoteWorkspaceContext & RemoteViewContext & {
    readonly webServer: WebServerRoutePort;
    readonly credentials: CredentialProvider;
    readonly settings: SettingsForms;
    readonly llm: LlmRuntime;
    readonly tools: ToolRuntime;
    readonly pluginInventory: PluginInventoryGateway;
    readonly pluginManager: PluginManager;
    readonly pluginMarket: PluginMarket;
};
export declare function ownDshMarketProxyUrl(webServer: Pick<WebServerRoutePort, 'port'>): string;
export declare function registerOwnDshMarketProxy(webServer: WebServerRoutePort, platform: EnterprisePlatformService): () => void;
export declare function ownDshMarketIndexUrls(configured: readonly string[], current: string | undefined): string[];
export declare function syncPluginMarketIndex(platform: EnterprisePlatformService, market: PluginMarket, logger: Context['logger'], marketUrl: string): Promise<void>;
/** 在 Harness 官方 Service 上挂载平台控制面并配置官方 dsh-llm-pi-ai。 */
type RuntimeConfig = Omit<Config, 'remote'> & {
    readonly remote: Config['remote'] | {
        get(): Config['remote'];
    };
};
export declare function apply(ctx: EnterpriseHostContext, config: RuntimeConfig): void;
export {};
//# sourceMappingURL=index.d.ts.map
import type { Context } from '@deepseek-ai/cordis';
import { type ToolDefinition } from '@deepseek-ai/dsh-tools';
import { type McpExposure, type McpExposureConfig, type McpExposureInput } from './mcp-pi-search.js';
export type { McpExposure, McpExposureConfig, McpExposureInput } from './mcp-pi-search.js';
export interface McpConnection {
    readonly serverName: string;
    readonly displayName: string;
    description?: string | undefined;
    instructions?: string | undefined;
    readonly exposure?: McpExposureInput;
    readonly toolExposure?: Readonly<Record<string, McpExposureInput>>;
    /** Public DSH names mapped to the MCP server's raw names for config matching. */
    rawToolNames?: ReadonlyMap<string, string>;
    readonly abort: AbortController;
    expiresAt?: number;
    ready: boolean;
}
/** 复用 DSH 的确定性命名契约，只做正向转换，绝不从公开名猜原始名。 */
export declare function publicMcpToolName(serverName: string, rawName: string): string;
export declare function mountMcpTools(ctx: Context, access: {
    fresh(): boolean;
    refresh(): Promise<void>;
    authorizationRequired?(): string[];
}): {
    register(definition: ToolDefinition, registry?: Pick<Context["tools"], "register">): () => void;
    begin(serverName: string, displayName: string, exposureConfig?: McpExposureConfig, namespace?: {
        description?: string;
    }): McpConnection;
    ready(connection: McpConnection): void;
    suspend(connection: McpConnection): void;
    revoke(connection: McpConnection): void;
    status(serverName: string): {
        discoveredToolCount: number;
        tools: {
            name: string;
            description: string;
            exposure: McpExposure;
        }[];
        exposure: McpExposure;
    };
    dispose(): void;
};
//# sourceMappingURL=mcp-tools.d.ts.map
/**
 * [INPUT]: 依赖 MCP 工具名称、英文描述、输入 schema 与 OwnDsh 的服务器/工具曝光配置。
 * [OUTPUT]: 提供 Pi vendored 的英文 tokenizer、schema 文档构造、BM25 排名与工具曝光解析。
 * [POS]: bundle 的 MCP 纯逻辑层；不依赖 Pi Agent、active set、loadout、Codemode 或传输运行时。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
export interface ToolSearchDocument {
    name: string;
    text: string;
}
export interface ToolSearchMatch {
    name: string;
    score: number;
}
export interface ToolRanker {
    rank(query: string, documents: readonly ToolSearchDocument[], limit: number): ToolSearchMatch[];
}
export interface ToolSearchInput {
    readonly name: string;
    readonly description?: string;
    readonly parameters?: unknown;
}
export interface ToolSearchNamespace {
    readonly name: string;
    readonly description?: string | undefined;
}
/** Lowercase terms, split at camelCase boundaries and non-alphanumerics, without stop words. */
export declare function tokenize(text: string): string[];
/** Schema descriptions and property names, recursively. */
export declare function schemaText(schema: unknown, parts: string[]): void;
/** Build the same search text Pi uses for a tool and its namespace. */
export declare function createToolSearchDocument(tool: ToolSearchInput, namespace?: ToolSearchNamespace): ToolSearchDocument;
/** Okapi BM25 with Pi's defaults. Ties keep document order. */
export declare class Bm25Ranker implements ToolRanker {
    private readonly k1;
    private readonly b;
    constructor(options?: {
        k1?: number;
        b?: number;
    });
    rank(query: string, documents: readonly ToolSearchDocument[], limit: number): ToolSearchMatch[];
}
/** OwnDsh runtime exposure modes projected from Pi's five MCP exposure intents. */
export type McpExposure = 'codemode' | 'deferred' | 'direct' | 'hidden';
/** Pi's fifth MCP intent is accepted as a compatibility input and projected to codemode. */
export type McpExposureInput = McpExposure | 'codemode-deferred';
export interface McpExposureConfig {
    readonly exposure?: McpExposureInput | undefined;
    readonly toolExposure?: Readonly<Record<string, McpExposureInput>> | undefined;
}
export declare function normalizeMcpExposure(exposure: McpExposureInput | undefined): McpExposure | undefined;
/** Resolve one tool, using Pi's codemode default when no setting exists. */
export declare function resolveMcpToolExposure(config: McpExposureConfig, toolName: string): McpExposure;
/** Resolve one tool while retaining an omitted server default for per-Agent projection. */
export declare function resolveMcpToolExposureOptional(config: McpExposureConfig, toolName: string): McpExposure | undefined;
//# sourceMappingURL=mcp-pi-search.d.ts.map
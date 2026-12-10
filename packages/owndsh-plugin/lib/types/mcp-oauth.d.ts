/**
 * [INPUT]: 依赖 Harness credentials 原子记录、官方 MCP SDK v2 OAuthClientProvider、平台浏览器与回环 callback。
 * [OUTPUT]: 提供身份/目标绑定的凭据与带 issuer/endpoint 校验的 OAuthClientProvider；持久化 SDK 凭据并在授权生命周期内保存 discovery/verifier。
 * [POS]: bundle 的 MCP 秘密边界；OwnDsh 不实现 discovery、PKCE、token exchange 或 refresh，只隔离凭据并交接系统浏览器与回环回调。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { type CredentialKey, type CredentialProvider } from '@deepseek-ai/dsh-credentials';
import { type OAuthClientInformationContext, type OAuthClientMetadata, type OAuthClientProvider, type OAuthDiscoveryState, type StoredOAuthClientInformation, type StoredOAuthTokens } from '@modelcontextprotocol/client';
import { type LoopbackCallback } from '@owndsh/platform-client';
export interface McpCredentialOwner {
    platformUrl: string;
    userId: string;
    deviceId: string;
    installationId: string;
}
export interface McpCredentialBinding {
    ownerDigest: string;
    serverId: string;
    bindingDigest: string;
}
export declare function mcpOwnerDigest(owner: McpCredentialOwner): string;
export declare function mcpCredentialBinding(ownerDigest: string, assignment: Record<string, unknown>): McpCredentialBinding;
/** 单个身份和配置绑定的 writer；失效不可逆，重连由 runtime 创建新实例。 */
export declare class McpCredentialManager {
    private readonly credentials;
    readonly binding: McpCredentialBinding;
    readonly key: CredentialKey;
    readonly abort: AbortController;
    private readonly writes;
    private oauthTokens;
    private codeVerifier;
    private discovery;
    private needsAuthorization;
    constructor(credentials: CredentialProvider, binding: McpCredentialBinding);
    configured(kind: 'api-key' | 'oauth'): Promise<boolean>;
    apiKey(): Promise<string | undefined>;
    storeApiKey(secret: string): Promise<void>;
    /** 供官方 SDK transport 在每次请求前读取最新 token；不执行刷新。 */
    tokens(ctx?: OAuthClientInformationContext): Promise<StoredOAuthTokens | undefined>;
    /** 供官方 SDK 保存 token response；token 内容和 refresh 语义完全由 SDK 产生与消费。 */
    saveTokens(tokens: StoredOAuthTokens, ctx?: OAuthClientInformationContext): Promise<void>;
    clientInformation(ctx?: OAuthClientInformationContext): Promise<StoredOAuthClientInformation | undefined>;
    saveClientInformation(info: StoredOAuthClientInformation, ctx?: OAuthClientInformationContext): Promise<void>;
    saveCodeVerifier(value: string): void;
    getCodeVerifier(): string;
    saveDiscoveryState(state: OAuthDiscoveryState): void;
    discoveryState(): OAuthDiscoveryState | undefined;
    invalidate(scope: 'all' | 'client' | 'tokens' | 'verifier' | 'discovery'): Promise<void>;
    expiresAt(): number | undefined;
    authorizationRequired(): boolean;
    dispose(remove?: boolean): Promise<void>;
    private write;
    private record;
    private readGrant;
}
export interface McpOAuthProviderOptions {
    callback: LoopbackCallback;
    clientId?: string | undefined;
    scopes?: string[] | undefined;
    issuer?: string | undefined;
    resource?: string | undefined;
    authorizationEndpoint?: string | undefined;
    tokenEndpoint?: string | undefined;
    serverUrl: string;
    state: string;
    signal: AbortSignal;
}
/** 只实现官方 SDK v2 要求的宿主接缝；协议流程由 auth() 和 StreamableHTTPClientTransport 执行。 */
export declare class McpOAuthProvider implements OAuthClientProvider {
    private readonly manager;
    private readonly options;
    readonly redirectUrl: string;
    readonly clientMetadata: OAuthClientMetadata;
    constructor(manager: McpCredentialManager, options: McpOAuthProviderOptions);
    state(): string;
    private assertIssuer;
    private endpointMatches;
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
    clientInformation(ctx?: OAuthClientInformationContext): Promise<StoredOAuthClientInformation | undefined>;
    saveClientInformation(info: StoredOAuthClientInformation, ctx?: OAuthClientInformationContext): Promise<void>;
    tokens(ctx?: OAuthClientInformationContext): Promise<StoredOAuthTokens | undefined>;
    saveTokens(tokens: StoredOAuthTokens, ctx?: OAuthClientInformationContext): Promise<void>;
    saveAuthorizationServerUrl(issuer: string): void;
    redirectToAuthorization(url: URL): Promise<void>;
    saveCodeVerifier(value: string): void;
    codeVerifier(): string;
    saveDiscoveryState(state: OAuthDiscoveryState): void;
    discoveryState(): OAuthDiscoveryState | undefined;
    invalidateCredentials(scope: 'all' | 'client' | 'tokens' | 'verifier' | 'discovery'): Promise<void>;
    validateResourceURL(serverUrl: string | URL, resource?: string): Promise<URL | undefined>;
}
//# sourceMappingURL=mcp-oauth.d.ts.map
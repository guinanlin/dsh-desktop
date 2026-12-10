import { type CredentialProvider } from '@deepseek-ai/dsh-credentials';
import { type NoiseKeyPair } from '@owndsh/remote-core';
import { type RemoteDevice } from '@owndsh/contracts';
import type { EnterprisePlatformService } from '@owndsh/platform-client';
import { type DshCarrierContext } from './dsh-carrier.js';
import { type RemoteSocketFactory } from './server-connection.js';
import { type RemoteDshLink } from './secure-link.js';
export type { RemoteDshLink } from './secure-link.js';
export type { RemoteDshMux } from './dsh-carrier.js';
type RemotePlatform = Pick<EnterprisePlatformService, 'status' | 'subscribe' | 'remoteSession' | 'request' | 'markDeviceRevoked'> & {
    bootstrap(): {
        readonly user: {
            readonly id: string;
        };
    } | undefined;
};
export interface RemoteWorkspaceContext extends DshCarrierContext {
    readonly credentials: Pick<CredentialProvider, 'modifyRecord'>;
}
export interface RemoteWorkspaceRuntime {
    start(): void;
    setHostEnabled(enabled: boolean): void;
    dispose(): void;
    devices(signal?: AbortSignal): Promise<readonly RemoteDevice[]>;
    connect(deviceId: string, signal?: AbortSignal): Promise<RemoteDshLink>;
}
export declare function persistedHostKey(credentials: Pick<CredentialProvider, 'modifyRecord'>, owner: {
    readonly platformUrl: string;
    readonly userId: string;
    readonly installationId: string;
    readonly deviceId: string;
}): Promise<NoiseKeyPair>;
export declare function createRemoteWorkspaceRuntime(ctx: RemoteWorkspaceContext, platform: RemotePlatform): RemoteWorkspaceRuntime;
export declare class WorkspaceRuntime implements RemoteWorkspaceRuntime {
    private readonly ctx;
    private readonly platform;
    private readonly factory;
    private hostEnabled;
    private hostGeneration;
    private hostLifetime;
    private hostKey;
    private connecting;
    private started;
    private disposed;
    private generation;
    private lifetime;
    private unsubscribe;
    private presence;
    private incoming;
    private readonly outgoing;
    private presenceOpening;
    private retry;
    private heartbeat;
    private failures;
    constructor(ctx: RemoteWorkspaceContext, platform: RemotePlatform, factory: RemoteSocketFactory);
    start(): void;
    setHostEnabled(enabled: boolean): void;
    dispose(): void;
    devices(signal?: AbortSignal): Promise<readonly RemoteDevice[]>;
    connect(deviceId: string, signal?: AbortSignal): Promise<RemoteDshLink>;
    private reconcile;
    private stop;
    private stopHost;
    private scheduleRetry;
    private openPresence;
    private accept;
}
//# sourceMappingURL=workspace-runtime.d.ts.map
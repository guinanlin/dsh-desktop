/**
 * [INPUT]: 依赖 Harness host 的最小只读状态，刻意不依赖 Typert provider 或 connection。
 * [OUTPUT]: 对外提供 Remote 可见的 Host capability、粘性撤权状态和显式恢复入口。
 * [POS]: bundle/remote 的业务隔离边界；后续 session/file/terminal 才能在此之后接入。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { type HostCapabilityDescriptor } from './capability-probe.js';
export type HostRemotePresence = 'READY' | 'REFRESHING' | 'SIGNED_OUT' | 'REVOKED';
export interface HostBridge {
    capabilities(): HostCapabilityDescriptor;
    remoteEnabled(): boolean;
    setRemoteEnabled(enabled: boolean): void;
    presence(): HostRemotePresence;
    setPresence(state: HostRemotePresence): void;
    resetAfterExplicitRecovery(): void;
    close(): void;
}
export declare class DefaultHostBridge implements HostBridge {
    private state;
    private enabled;
    constructor(remoteEnabled?: boolean);
    capabilities(): HostCapabilityDescriptor;
    remoteEnabled(): boolean;
    setRemoteEnabled(enabled: boolean): void;
    presence(): HostRemotePresence;
    setPresence(state: HostRemotePresence): void;
    resetAfterExplicitRecovery(): void;
    close(): void;
}
//# sourceMappingURL=host-bridge.d.ts.map
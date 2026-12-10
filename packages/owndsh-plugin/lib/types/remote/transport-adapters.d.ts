/**
 * [INPUT]: 依赖 ticket 下发的 ICE server、浏览器 WebRTC API 和 Remote relay sender。
 * [OUTPUT]: 提供统一的 DataChannel/Relay transport adapter，保证路径选择不穿透业务层。
 * [POS]: bundle/remote 的 R5 传输层；不决定授权、不解码 Noise 业务正文。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { type RemoteTransportKind } from '@owndsh/remote-core';
import type { RemoteRelayFrame } from '@owndsh/contracts';
import type { RemoteServerConnection } from './server-connection.js';
export interface RemoteTransport {
    readonly kind: RemoteTransportKind;
    send(payload: Uint8Array): void;
    close(): void;
}
export interface WebRtcTransportOptions {
    readonly iceServers: readonly RTCIceServer[];
    readonly onMessage: (payload: Uint8Array) => void;
    readonly onCandidate: (candidate: RTCIceCandidateInit) => void;
}
export declare class WebRtcDataChannelTransport implements RemoteTransport {
    readonly kind: "p2p";
    private readonly peer;
    private readonly channel;
    constructor(options: WebRtcTransportOptions, channel?: RTCDataChannel);
    offer(): Promise<RTCSessionDescriptionInit>;
    answer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit>;
    setAnswer(answer: RTCSessionDescriptionInit): Promise<void>;
    addCandidate(candidate: RTCIceCandidateInit): Promise<void>;
    send(payload: Uint8Array): void;
    close(): void;
}
export declare class RelayTransport implements RemoteTransport {
    private readonly connection;
    private readonly linkId;
    private readonly onMessage;
    readonly kind: "relay";
    private readonly framer;
    constructor(connection: RemoteServerConnection, linkId: string, onMessage?: (payload: Uint8Array) => void);
    send(payload: Uint8Array): void;
    receive(frame: RemoteRelayFrame): void;
    close(): void;
}
export declare function chooseTransport(available: readonly RemoteTransportKind[]): RemoteTransportKind;
//# sourceMappingURL=transport-adapters.d.ts.map
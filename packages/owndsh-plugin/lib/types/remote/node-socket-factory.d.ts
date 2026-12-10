/**
 * [INPUT]: 依赖 Node Host 的内存 Access Token、`ws` WebSocket client 和 RemoteSocketLike seam。
 * [OUTPUT]: 提供带 Bearer 和平台 Origin 的 Node WSS factory，不把 Token 写入 URL 或日志。
 * [POS]: bundle/remote 的 Host 与本机 Controller 的网络边界；两者都使用平台内存 Bearer，浏览器不接触 Token。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { RemoteSocketFactory } from './server-connection.js';
export declare function createNodeRemoteSocketFactory(): RemoteSocketFactory;
//# sourceMappingURL=node-socket-factory.d.ts.map
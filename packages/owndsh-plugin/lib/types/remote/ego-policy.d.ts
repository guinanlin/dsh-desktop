import type { PluginInventoryGateway } from '@deepseek-ai/dsh-host-plugin-inventory';
import type { PluginManager } from '@deepseek-ai/dsh-plugin-manager';
import { type EgoCapability } from '@owndsh/contracts';
export interface EgoContext {
    readonly pluginInventory?: Pick<PluginInventoryGateway, 'list'>;
    readonly pluginManager?: Pick<PluginManager, 'listBundles'>;
}
export type EgoLocalFetch = (path: string, method: string, body: Uint8Array | undefined, signal: AbortSignal) => Promise<Response>;
export declare function createEgoPolicy(ctx: EgoContext, localFetch: EgoLocalFetch, packageVersion?: () => string): {
    available: () => Promise<EgoCapability>;
    close: () => Promise<void>;
    fetch(path: string, method: string, bytes: Uint8Array | undefined, signal?: AbortSignal): Promise<Response>;
};
//# sourceMappingURL=ego-policy.d.ts.map
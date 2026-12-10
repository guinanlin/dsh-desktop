import type { Logger } from '@deepseek-ai/cordis';
import type { TypertGateway } from '@deepseek-ai/dsh-api-gateway';
import { type HostConnectionHandle } from '@deepseek-ai/dsh-client-connection';
import { type DshCarrier } from '@owndsh/remote-core';
export { DSH_CARRIER_VERSION, safeHeaders } from '@owndsh/remote-core';
import { type EgoContext } from './ego-policy.js';
import { type WorkspaceCatalog } from './dsh-policy.js';
export interface DshCarrierContext extends EgoContext {
    readonly connection: Pick<HostConnectionHandle, 'admit'>;
    readonly typertGateway: Pick<TypertGateway, 'wireStream'>;
    readonly webServer: {
        getOrigin(): string;
    };
    readonly workspaceRegistry: WorkspaceCatalog;
    readonly logger?: Pick<Logger, 'info'>;
}
export type { DshCarrier, DshFetchInit, RemoteDshMux } from '@owndsh/remote-core';
export declare function openDshCarrier(ctx: DshCarrierContext, signal: AbortSignal): Promise<DshCarrier>;
//# sourceMappingURL=dsh-carrier.d.ts.map
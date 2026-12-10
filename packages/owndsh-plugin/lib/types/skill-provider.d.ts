/**
 * [INPUT]: 依赖官方 dsh-skill registry/filesystem provider 和 OwnDsh 固定 DSH_HOME 解析
 * [OUTPUT]: 将 OwnDsh 全局 skill 根目录挂载为官方 filesystem provider 的隔离委托，并按设备 manifest 过滤 disabled skill
 * [POS]: bundle 的 skill 运行时接缝；parser、rank、watcher 和目录扫描全部交给官方 provider，只保留最小 Effective 过滤
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { Context } from '@deepseek-ai/cordis';
/** 挂载唯一 OwnDsh 全局根；其他 DSH root 由官方 provider 保持在本接缝之外。 */
export declare function mountEnterpriseSkillProvider(ctx: Context): () => void;
//# sourceMappingURL=skill-provider.d.ts.map
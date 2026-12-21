# owndsh-plugin

第三方构建输入，不是本仓库维护的源码。

- 上游：https://github.com/boe1900/owndsh `8461af8880684a825806e1caa43512dcd7e097a5` 的 `plugin/packages/bundle`
- 版本：`0.1.0-beta.24`，peer 改为当前 Desktop 的 Harness `0.3.0-rc.4`、Cordis `4.2.1`、Schemastery `3.20.1`
- `@deepseek-ai/dsh-tool-executor-ptc` 换成仍导出 `renderToolsSdk` 的 `@deepseek-ai/dsh-tool-registry-ptc`。alpha.3 没有 Python SDK 渲染，第四种程序格式改为 `scoped-repl`
- 工具注册改为 alpha.3 的单参数 `register`。远程 carrier 的版本号改为 `0.2.3-alpha.3`，准入改为 `connection.admit`
- 界面和用户可见提示里的产品名从 OwnDsh 改为 DtyDsh。包名 `owndsh-plugin`、设置项 `owndsh` 和 `window.__OWNDSH_REMOTE_VIEW__` 保持原样，避免已保存的登录和 Profile 配置失效。

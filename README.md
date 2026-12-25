# 会议工作台 · Meeting Workbench

会议工作台是 DeepSeek Harness（DSH）的侧边栏插件。你可以手动创建会议，或从 Coremail、CalDAV 和 ICS 文件导入日程，在同一处记录讨论、跟进行动事项，并用 Word 模板导出正式纪要。

## 在 DeepSeek Harness 中安装

插件 2.2.0 的兼容范围为 `^0.3.0-rc.4`。可以从 DeepSeek Harness 的官方发布页获取客户端。使用 Web 界面的用户可按官方仓库说明启动 DSH。安装插件时，运行 DSH 的设备需要能访问 GitHub。 [DeepSeek Harness Releases](https://github.com/deepseek-ai/deepseek-harness/releases) · [Web 启动说明](https://github.com/deepseek-ai/deepseek-harness#run)

1. 打开 DSH 左侧的「插件」，在「实验性插件」中启用「自定义插件索引」。
2. 进入「发现 → 添加索引源」，在「源地址」中粘贴下方 Git 仓库地址。「索引文件路径」和「Git 引用」留空，使用默认分支根目录中的 `index.json`，然后点「添加」。

   ```text
   https://github.com/hanwyn817/dsh-meeting-workbench
   ```

   也可以在「源地址」中直接粘贴以下 JSON 索引地址。

   ```text
   https://raw.githubusercontent.com/hanwyn817/dsh-meeting-workbench/main/index.json
   ```

3. 在「发现」中找到「会议工作台」或搜索 `dsh-meeting-workbench`，点击「安装」，核对仓库来源并确认。安装完成后选择「立即启用」，或在「已安装」列表中打开插件开关。
4. 按 DSH 提示重载后，从左侧边栏打开「会议工作台」。

入口和索引设置可参阅 [DeepSeek Harness 插件索引指南](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/docs/user/guide/plugin-market.zh.md)。

## 在工作台中整理第一场会议

1. **创建会议。** 点击「新建会议」，在「会议信息」填写标题、日期和参会人员等信息。也可打开「会议日历 → 日历导入」，预览 Coremail、CalDAV 或 ICS 日程，勾选所需会议后确认导入。
2. **记录与标注。** 在「会议记录」输入或粘贴正文。选中文字后可以标为重点、行动事项、个人跟进或「不相关」。行动事项会进入正式纪要的行动事项表。「我的跟进」只列出未完成事项，点击会议名称或日期可回到来源会议。勾选完成后，事项自动归档并从列表移除。在来源会议中取消勾选即可恢复。
3. **配置 DSH 模型。** 在 DSH 中配置一个可用的模型，再在工作台打开「设置 → AI 写作偏好 → 纪要整理模型」。选择「沿用 DSH 默认模型」，或从列表中指定一个已配置的模型，点击「保存修改」。可在同一页调整「生成会议纪要提示词」。
4. **整理纪要。** 打开「会议纪要」，点击「AI 生成草稿」，核对会议决议正文和待核实事项，再点「采用草稿」。也可以点击「手动编写」。
5. **预览并导出。** 核对纪要正文、基本信息和行动事项，点击「导出 Word → 预览」。确认后返回导出设置并点击「导出 Word」。工作台提供通用模板，也支持在「设置 → Word 模板」上传自定义模板。整理完成后，可将「会议状态」设为「已完成」。
6. **收录到知识库。** 在「会议纪要」点击「… → 收录到知识库」，保存会议名称、日期和决议正文。也可直接在「会议知识库」导入历史 JSON 文件，预览查重结果后再导入。使用空格分隔多个关键词，点击「筛选」可设置日期范围和匹配方式。

### 使用自定义模型

在「设置 → AI 写作偏好 → 纪要整理模型」选择「自定义 · OpenAI / 兼容接口」，填写 HTTPS Base URL、支持 Chat Completions 的模型 ID 和 API Key。使用 OpenAI 时，Base URL 为 `https://api.openai.com/v1`。插件会在 Base URL 后追加 `/chat/completions`。保存修改后，可点击「测试已保存模型」。

## 更新与备份

- **索引更新。** 在「发现」刷新原索引，出现新版本后点击「更新」，按 DSH 提示重载。
- **备用安装包。** 在 GitHub Releases 下载对应版本的 `.tgz`，打开 DSH 的「插件 → 添加插件 → 安装第三方插件」，在「包名或地址」填入 `.tgz` 的本地绝对路径。使用压缩包安装时，后续可用新版包更新，或迁移至索引安装。 [GitHub Releases](https://github.com/hanwyn817/dsh-meeting-workbench/releases)
- **从安装包迁移到索引。** 确认会议均已保存并处理未同步草稿。在「设置 → 数据、快照与导出」点击「打开数据目录」，备份整个目录并保留旧安装包。在「发现」确认可安装兼容版本后，卸载旧插件时保留数据目录，再从索引安装。安装后核对会议、纪要、模板和个人跟进。
- **恢复记录或纪要。** 在「会议记录」或「会议纪要」打开「历史版本 → 自动快照」，选择时间预览、复制或恢复。旧版定稿也可在纪要的「历史版本」中查看和恢复。保留期限、模板占位符和旧版迁移细节见 [详细说明](docs/DETAIL.md)。

## 数据与隐私

工作台默认将会议数据写入 DSH 运行设备的 `~/.dsh/meeting-workbench/`。快照包含未加密的会议原文、标注和纪要。会议知识库独立保存在该目录的 `knowledge/records.json`，含更新前的正文。知识库和备份都是明文文件，导入和搜索均不调用 AI。

使用 AI 功能时，工作台会将请求所需内容发送给选定的模型服务。生成纪要时，请求包含写作提示词、会议标题、日期及排除「不相关」标注后的原始记录。自定义模型的 API Key 存入 DSH 凭据库。

## 升级注意事项

- 旧版 Coremail 凭据缺少连接地址绑定。升级后请在设置中重新连接一次。日历请求不再跟随重定向，请填写最终地址。
- 会议记录保留常用文本格式，移除外部资源、链接目标及非编辑器样式。升级前建议备份数据目录。
- 「我的跟进」未同步的标题和完成状态会暂存在当前浏览器的本地存储中，保存成功后清除。请在可信设备上使用。重新打开时如有未同步修改，可选择恢复。
- Word 模板最多允许 2048 个条目，单项解压不超过 32 MiB，合计不超过 96 MiB。

## 开发与发布

使用 Node.js 22 构建和测试此插件。修改 `src/client/` 后，运行构建命令重新生成 `client.js`。

```sh
npm ci
npm run build:client
npm test
npm pack
```

将生成的 `.tgz` 安装到兼容的 DSH 中，启用后从侧边栏打开工作台。

1. 更新 `package.json` 的版本号，构建并测试后提交代码，给该提交打上 `vX.Y.Z` 标签。
2. 在该提交运行 `npm run index:release`，核对 `index.json` 的版本和完整提交 ID，再单独提交索引。
3. 用 `git push --atomic origin main refs/tags/vX.Y.Z` 发布分支和标签。从标签对应的干净工作目录执行 `npm pack`，将安装包附到同名 GitHub Release，再验证线上索引和安装包。

# 异鼠桌宠 v0.3.0 更新公告｜已实测兼容 DSH NEXT 2.0.32-next

升级 DSH 后，异鼠提示「版本过时」、安装被拒，或是从输入框上方消失了？**异鼠桌宠 v0.3.0 已修复由版本检查引起的这些问题。** 旧版用户可以直接升级，无需先卸载，也不用开启版本豁免。已装 v0.3.0 且运行正常的用户无需重装。

**[下载异鼠桌宠 v0.3.0（ZIP，约 4.4 MB）](https://github.com/Jim-640/dsh-yishu/releases/download/v0.3.0/dsh-yishu.zip)**　·　[一页升级指南（PDF）](https://github.com/Jim-640/dsh-yishu/releases/download/v0.3.0/dsh-yishu-v0.3.0-update-zh-CN.pdf)　·　[手动安装说明](https://github.com/Jim-640/dsh-yishu/blob/v0.3.0/AI-INSTALL.md)

## 最新版 DSH 实测结果

2026 年 12 月 31 日，我们在 Windows x64 上保留原配置，将 DSH NEXT 从 2.0.24-next 升至当日最新版 [2.0.32-next](https://github.com/anywhere-labs/dsh-desktop/releases/tag/v2.0.32-next)（内核 0.4.0-rc.2）。首次启动、手动刷新插件列表、退出并重启后，均未再出现「版本过时」提示。异鼠组件显示「运行中」，点击输入框上方的异鼠可以打开「异鼠窝」。

## 旧版怎么升级

适用于 **v0.1.0、v0.1.1、v0.1.2 和 v0.2.0**，可直接升到 v0.3.0。首次安装也可以按下面的步骤操作。

1. **下载并解压。** 将上面的 `dsh-yishu.zip` 解压到一个新文件夹。保留里面的 `dsh-yishu-0.3.0.tgz` 原样，别再解压，也别混用旧版安装脚本。
2. **让 DSH 安装。** 在 DSH NEXT 里，把含有 `AI-INSTALL.md` 和 `install.cjs` 的文件夹选为工作区。将下面整段话复制到能执行本机命令的 DSH 对话里发送。

   ```text
   请阅读当前文件夹里的 AI-INSTALL.md，核对安装包和脚本的校验值。
   确认当前 DSH NEXT 的 Profile，备份插件清单和锁文件。
   帮我安装或升级异鼠桌宠到 v0.3.0，完成后验证并告诉我结果。
   请保留其他插件和会话，不要替我重启。
   ```

3. **确认后重启。** 看到 `VERIFIED` 后，等手头任务完成，选择「应用 → 退出并重启」。如果验证失败，请先保留原配置和错误提示。
4. **找回鼠鼠。** 打开「插件 → 异鼠桌宠 → 版本信息」，确认当前版本为 `0.3.0`。在「设置」里确认组件为「运行中」并开启「在输入框显示」，再回到工作区对话，点击异鼠打开「异鼠窝」。

**还在提示过时？** 请先核对安装时的 Profile 是否与当前使用的一致，再确认解压文件夹里是 `dsh-yishu-0.3.0.tgz`。若仍有问题，反馈时请附上 DSH NEXT 版本、插件版本和报错文字，隐去密钥与聊天内容。

## 其他更新与兼容范围

- 修复同一步中有多次模型请求时，哈哈币可能少算新增 Token 的问题。
- 保留翻箱、偷笑、举杯、54 句本地台词和 2 段退出音效。桌宠不使用麦克风，不含变声器。
- 我们还用独立配置测试了 Windows x64 版 DSH NEXT 2.0.24-next、2.0.26-next、2.0.29-next 和 2.0.32-next 的安装和界面。其他平台尚未实测。

<details>
<summary>查看安装包 SHA-256 校验值</summary>

`dsh-yishu.zip` 的 SHA-256 为 `60eabd3a4e16d2d8915f8251cfb2019a7c7a71568091ea4d5f75cce85d30a7b8`。

`dsh-yishu-0.3.0.tgz` 的 SHA-256 为 `c51c9e98f7b1ee681ed8f5eb45d50edfb1b39346358e6296f16dafe8e4ec5f1f`。

</details>

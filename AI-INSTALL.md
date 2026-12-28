# 把异鼠装进 DSH NEXT

**给使用者**　解压整个 ZIP，在 DSH NEXT 里把解压后的文件夹选为工作区，然后把这段话发给 DS。

> 请阅读这个文件夹里的 AI-INSTALL.md，检查安装脚本和校验值，帮我把异鼠桌宠装到当前的 DSH NEXT，装完验证。保留其他插件和会话，不要替我重启。

若只有这份说明，请先下载 [完整安装包](https://github.com/Jim-640/dsh-yishu/releases/latest/download/dsh-yishu.zip)。保留里面的 `.tgz` 原样。只有能读取本机文件并运行终端命令的 AI 才能代装。普通网页聊天可以指导你操作。

## 给执行安装的 AI

仅在用户明确要求安装时执行。目标为当前用户、当前 Profile 的 `dsh-yishu@0.2.0`。适用已初始化的 Windows 版 DSH NEXT，实测 2.0.24，内置 DSH 0.2.2-rc.5。使用普通用户权限即可，无需密钥、Python、GPU 或配音模型。

### 1　核对文件

在解压文件夹工作。先阅读 `install.cjs`，核对以下命令输出和 `SHA256SUMS.txt`。若校验失败，停止并从 [对应发行页](https://github.com/Jim-640/dsh-yishu/releases/tag/v0.2.0) 重新获取同一版本。其他版本请用随包的安装说明。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\install.cjs', '.\dsh-yishu-0.2.0.tgz', '.\AI-INSTALL.md'
Get-Content -Encoding UTF8 -LiteralPath '.\SHA256SUMS.txt'
```

- 安装助手 SHA-256 为 `8fd368e260d58bb761ddebaca1eb033659e6d7bd34d51ce561358430fe973a74`。
- 插件 SHA-256 为 `84579f2e7029731150ed7ddf3f506d3105153cdbc137436d90e57f3fed034e6b`。

### 2　只读检查

优先在 DSH NEXT 内置终端运行。也可用电脑上已有的 Node.js。普通终端找不到 `node` 时，请从「设置 → 桌面设置」打开 DSH 终端，再切换到解压目录。

```powershell
node .\install.cjs --check
```

核对输出的路径与 DSH NEXT 桌面设置中的数据目录和当前 Profile。默认数据目录为 `~/.dsh`，默认 Profile 为 `desktop`。多套配置、便携版或路径不符时先查明目标。不要猜测。

- 若已输出 `VERIFIED`，同一版本已经安装，无需重复操作。
- 若输出 `READY` 且目标正确，方可安装。发现旧版 0.1.x 时请确认用户愿意升级。
- 找不到 Profile 时，先让用户正常打开一次 DSH NEXT 并完成初始化。
- 自定义路径可在每个命令后追加 `--home "数据目录绝对路径" --profile "配置名称" --exe "DSH NEXT.exe 绝对路径"`。按需指定，数据目录就是包含 `profiles` 的那一层。不要照抄占位文字。

### 3　安装和验证

按顺序运行，每步退出码非零时停下并说明原因。

```powershell
node .\install.cjs --install
```

```powershell
node .\install.cjs --verify
```

安装助手把已校验的插件存到目标数据目录的 `local-plugins` 下，备份当前 Profile 的插件清单和已有锁文件，再调用 DSH NEXT 自带的插件命令离线安装，禁用安装脚本。保留持久副本。不要删除其他插件、清空配置、改执行策略或强行结束客户端。

只有退出码为 0 且输出 `VERIFIED` 才能报告“已安装并通过文件检查”。告诉用户安装的版本和对应 Profile。遇到文件占用就等相关任务结束。若依赖缺失或验证失败，保留本地备份并说明错误。无需读取或上传账号、密钥、聊天记录或整份配置。

### 4　确认界面

等当前任务结束后，由用户正常重启 DSH NEXT。新开对话，输入框上方应有一只露齿笑的异鼠，点它能打开「异鼠窝」。未看到实际界面时请说明界面仍待确认。

- 想让它安静一点，在「异鼠窝」里调低音量，或关闭「异鼠配音」只看气泡。
- 点过「退出桌宠」后，在「插件 → 异鼠桌宠」重新打开「在输入框显示」。
- 若用户要求卸载，使用当前 Profile 的插件管理页移除「异鼠桌宠」。
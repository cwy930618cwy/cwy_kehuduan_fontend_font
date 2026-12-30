# CWY 前端首次提交和 git pull 报错

## 这次发生了什么

检查目录为 `E:\kehuduan\cwy_kehuduan_fontend_font`。本地 `main` 还没有提交，暂存区为空。新建本文前有 107 个未跟踪文件。对 `origin` 执行只读查询成功，GitHub 返回 0 个分支，远端还没有 `main`。

你贴出的消息是拉取时的报错。

```text
Your configuration specifies to merge with the ref 'refs/heads/main'
from the remote, but no such ref was fetched.
```

本地配置指定拉取 `origin/main`，但远端还没有这条分支，所以 `git pull` 找不到可合并的内容。`git status` 中的 `[gone]` 在本次检查中表示找不到跟踪分支，不能据此认定以前有分支被删除了。

本地提交是另一个步骤。`??` 表示未跟踪，普通 `git commit` 不会自动包含这些新文件。即便用 `git commit -a` 也不会加入未跟踪的新文件。当前没有暂存内容，直接提交就没有文件可写入。若你另有一条提交报错，以那条原文为准。

## 按这个顺序首次提交

在项目根目录打开 Git Bash。先确认 `origin` 指向你要提交的公司前端仓库。若原本应该有历史记录，或远程地址不对，先核对仓库归属和地址，再继续。不要强推。

```bash
cd /e/kehuduan/cwy_kehuduan_fontend_font
git remote -v
git status -sb
git ls-remote --heads origin
```

如果最后一条命令成功且没有输出，确认这是新仓库后，先预览会加入哪些文件。

```bash
git add --dry-run .
```

检查 `.env.dev`、`.env.pro`、`project.private.config.json`、`.vscode/` 和个人文档。只选需要放入公司仓库的文件，别把密码、令牌或私人材料提交上去。确认预览中的内容都要提交时，可执行以下命令。

```bash
git add .
git diff --cached --stat
git status -sb
```

看到文件前面从 `??` 变成 `A `，就说明已经加入暂存区。首次提交前，如要从暂存区排除单个文件并保留本地文件，可以用 `git rm --cached -- 文件名`。确认暂存清单后再提交。

```bash
git commit -m "feat: 初始化 CWY 客户端登录注册和主界面"
git log -1 --oneline
```

看到提交编号，说明本地提交已经成功。确认可以发布到刚才核对的远端后，再执行以下命令创建远端 `main` 分支。

```bash
git push -u origin main
```

首次推送成功后，后续有远端更新再使用 `git pull`。如果用图形界面，先选中“未跟踪文件”并加入暂存区，再填写提交说明、提交到本地，最后推送 `main`。

## Git 被改了吗

当前项目和下载的模板各有独立的 `.git`。本次框架迁移修改了项目的 `.gitignore`、`package.json` 和提交规范配置，未替换仓库的 `.git` 或修改 `origin`。检查时作者身份有效，`.git/hooks` 中只有 `.sample` 样例，没有生效的 `pre-commit` 或 `commit-msg` 钩子。Git 没有报告对象损坏。无需删除 `.git`、重新初始化、切换到 `master` 或跳过钩子。

## 如果仍然失败

| 提示 | 怎么查 |
| --- | --- |
| `nothing added to commit`、`untracked files present` | 运行 `git diff --cached --name-only` 核实有没有暂存文件 |
| `src refspec main does not match any` | 运行 `git log -1 --oneline` 确认已有提交，再用 `git branch --show-current` 看当前分支 |
| `403`、`Permission denied` | 核对 GitHub 登录账号和目标仓库的写权限。能读取远端不代表能推送 |
| `non-fast-forward`、`fetch first` | 远端可能已被其他人初始化。先核对远端历史，避免覆盖他人提交 |
| `warning: LF will be replaced by CRLF` | 这是换行符提示，继续查看是否有 `fatal` 或 `error` |

排查时请保留失败的那条命令和完整错误信息，隐藏访问令牌、密码等私密内容。

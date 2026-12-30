# CWY 前端项目说明 · Taro 模板版

客户端提供账号注册、登录和主界面。登录后显示“你好，用户名”、用户编号和退出按钮。主界面每次重新显示都会读取后端资料，后台改名、退出或删除账号后，切回客户端即可看到变化。

工程基于下载的 [lexmin0412/taro3-react-template](https://github.com/lexmin0412/taro3-react-template/tree/d5955632ff2a083fee54ea9c535b75713de8674d) 重建。本机模板目录为 `E:\kehuduan\taro3-react-template`，后续开发请在 `E:\kehuduan\cwy_kehuduan_fontend_font` 进行。客户端可独立安装和构建。

## 1. 在这台电脑上启动

本机用 Node.js 18 和 pnpm 8.9.2。当前目录已安装依赖，直接执行下面的命令。

```powershell
Set-Location 'E:\kehuduan\cwy_kehuduan_fontend_font'
pnpm dev:h5
```

手动打开 [http://127.0.0.1:10086/](http://127.0.0.1:10086/)，按 Ctrl+C 停止监听。全新环境先在项目根目录执行 `pnpm install --frozen-lockfile --ignore-scripts`。这条命令按锁文件安装，跳过安装脚本和 Husky 钩子安装。原有 `npm run dev:h5` 等脚本调用方式也能用，依赖统一用 pnpm 管理。

| 工程 | 本机位置或入口 | 作用 |
| --- | --- | --- |
| Taro 客户端 | [10086](http://127.0.0.1:10086/) | H5 页面和开发代理 |
| Spring Boot | [8081 的当前用户接口](http://127.0.0.1:8081/user/user/me) | 校验账号密码、读写 MySQL、管理 Java Session |
| Vue 后台 | [9527](http://127.0.0.1:9527/) | 使用同一套 [用户接口](../../cwy_kehuduan_fontend_back/src/api/user.js)，可用于检查账号变化 |

真实注册和登录需要 MySQL 与 Java 正常运行，Vue 后台可以单独启动。联调顺序见 [三端联通操作手册（Taro 模板版）](../../AI_Skills/02_三端联通操作手册_Taro模板版.md)。

## 2. 从哪里读代码

先打开 [app.config.ts](../src/app.config.ts) 看页面注册，再沿 [登录页](../src/login/index.tsx) → [MobX 状态](../src/shared/store/app.ts) → [UserService](../src/shared/services/root/user.service.ts) → [BaseRequest](../src/shared/utils/request.ts) 阅读一次登录请求。成功后看 [首页](../src/index/index.tsx) 如何重新确认会话。

| 目录或文件 | 修改内容 |
| --- | --- |
| [src/app.tsx](../src/app.tsx) | 应用入口，使用模板的 Provider 注入 MobX 状态 |
| [src/login/](../src/login/) | 登录和注册共用的表单、输入校验、模式切换和样式 |
| [src/index/](../src/index/) | 主界面、账号资料、退出和重试 |
| [src/webview/](../src/webview/index.tsx) | 微信隐私政策页，只加载固定地址 |
| [src/shared/components/](../src/shared/components/) | PageContainer、导航栏和富文本组件 |
| [src/shared/styles/](../src/shared/styles/) | SCSS 变量与混入。页面设计宽度 750，NutUI 组件按 375 处理 |
| [src/shared/utils/](../src/shared/utils/) | 请求基类、路由、页面显示 Hook、表单校验和提示 |
| [src/shared/store/](../src/shared/store/) | 当前用户、加载和提交状态。页面通过 `useStore()` 使用 |
| [src/shared/services/root/](../src/shared/services/root/) | 业务接口方法和数据类型 |
| [src/shared/interceptors/](../src/shared/interceptors/) | 地址、请求头、参数、响应与内部请求头清理 |
| [src/shared/constants/](../src/shared/constants/) | 接口地址、会话 Cookie 名、业务码、隐私政策地址 |
| [config/](../config/) | 编译、分端输出、插件和本地代理 |
| [generators/](../generators/) | `pnpm new` 使用的 Plop 模板 |

`@/` 指向 `src/shared/`。例如 `@/services/root/user.service` 对应 `src/shared/services/root/user.service.ts`。路径别名由 [config/index.js](../config/index.js) 和 [tsconfig.json](../tsconfig.json) 共同定义。

原模板的表单、路由演示、个人中心、演示服务和自定义 TabBar 存放在 [docs/examples](../docs/examples/)，没有注册到客户端。项目保留了模板的 404 页面。模板附带的 GitHub 工作流已改为手动构建检查，不会自动发布公司代码。

## 3. 登录、注册和主界面

1. 打开 `login/index`，页面调用 `app.refresh()`，通过 `GET /user/user/me` 检查会话。已有会话就进入 `index/index`。
2. 未登录时可以切换注册。账号去掉首尾空白后最多 64 个字符。密码不能全为空白，提交时保留原值。两种模式都要求勾选隐私政策。
3. 注册成功后保留账号并清空密码，返回登录模式。重名时保留表单并显示后端提示。
4. 登录成功后使用 `Router.backToHome()` 重新打开首页。首页再次调 `me`，确认新会话能读到当前用户。
5. 切回 H5 标签页或重新显示小程序页面时，[usePageShow](../src/shared/utils/hooks.ts) 再次检查资料。[app.ts](../src/shared/store/app.ts) 只接收最新查询，避免旧响应覆盖退出结果。
6. 首页遇到网络错误会显示“重新加载”。会话失效会回到登录页。退出失败时保留当前页面，方便重试。

**隐私政策**沿用《棋友之家隐私政策》。H5 在新窗口打开，微信使用固定 WebView 地址。上线前请确认文案、链接和小程序业务域名是否适用于 CWY。更换时检查 [常量](../src/shared/constants/index.ts)、[登录页文案](../src/login/index.tsx) 和 [微信页标题](../src/webview/index.config.ts)。

## 4. 怎么连接后端

[UserService](../src/shared/services/root/user.service.ts) 继承模板的 `BaseRequest`，接口与 [Java UserController](../../cwy_kehuduan/sky-server/src/main/java/com/sky/controller/user/UserController.java) 一一对应。路径中的两个 `user` 都要保留。

| 前端方法 | Java 请求 | 业务结果 |
| --- | --- | --- |
| `register` | `POST /user/user/register` | 新建账号，成功时 `data` 为空 |
| `login` | `POST /user/user/login` | 返回用户资料，服务端换发 Session |
| `getCurrentUser` | `GET /user/user/me` | 返回资料或未登录状态 |
| `logout` | `POST /user/user/logout` | 使当前会话失效 |

注册和登录只发送 `username`、`password` 两个 JSON 字段。接口超时设为 10 秒。响应必须是 HTTP 200，业务成功码为数字 `1`。用户资料包含 `id`、`username` 和 `createTime`。仅查询当前用户时把 `code = 0` 视为未登录，其他请求失败显示 `msg`。

[BaseRequest](../src/shared/utils/request.ts) 依次注册五个拦截器。`url` 拼接服务地址，`header` 在微信端携带会话，`param` 处理空参数，`data` 校验返回值，`del` 在发出请求前删除内部配置字段。响应返回后，微信端只保存成功登录时最后下发的 `CWY_XIAOPI_SESSION`，退出或过期后清除。H5 由浏览器处理 HttpOnly Cookie。模板自带的请求日志未启用，避免记录密码和会话。

| 端 | 配置 | 请求路径 |
| --- | --- | --- |
| H5 开发 | [.env.dev](../.env.dev)、[config/local.js](../config/local.js) | `/dev-api/user/user/login` 经本地代理移除 `/dev-api` 后发送至 `http://127.0.0.1:8081/user/user/login` |
| H5 生产 | [.env.pro](../.env.pro) | `/prod-api/user/user/login` 由部署站点反向代理到 Java，并移除 `/prod-api` |
| 微信 | [config/index.js](../config/index.js) 中的 `BACKEND_URL` | 直接使用后端完整地址，不经过 H5 代理 |

修改环境变量后重新启动编译。H5 采用模板的 browser 路由，部署时先匹配 `/prod-api/` 和静态文件，再将 `/login/index`、`/index/index` 等页面地址回退到 `index.html`，否则直接刷新可能出现 404。

H5 与管理端需在同一浏览器使用相同主机名，例如两边都用 `127.0.0.1`。微信单独维护会话。手机上的 `127.0.0.1` 指向手机本身，真机需配置手机可访问的 HTTPS 地址及微信合法域名。

## 5. 以后加功能

执行 `pnpm new`，选择模板的四种生成器。下面是输入示例，生成后还需将业务接入相应入口。

| 生成器 | 输入示例 | 生成文件和接入方式 |
| --- | --- | --- |
| `page` | `profile`、`index`、个人资料 | `src/profile/index.tsx`、`.scss` 和 `.config.ts`。在 `app.config.ts` 登记路径后通过 Router 跳转 |
| `component` | `LoginPanel`、登录面板 | `src/shared/components/login_panel/index.tsx` 和样式。用 `@/components/login_panel` 引入 |
| `service` | `root`、`profile`、个人资料 | `src/shared/services/root/profile.service.ts`。按 UserService 的写法添加方法 |
| `mobx` | `profile`、个人资料 | `src/shared/store/profile.ts`。将状态加入 `src/shared/store/index.ts` 导出的对象 |

只在当前页面使用的输入值和勾选状态由 React Hooks 保存。用户资料等需要在页面间共享的数据放在 MobX。接口和页面分开维护，新增业务接口时复用请求基类和拦截器。

## 6. 构建和验证

| 命令 | 用途 |
| --- | --- |
| `pnpm lint`、`pnpm typecheck` | 校验源码规范与类型 |
| `pnpm build:h5` | 生成生产 H5 到 `dist/h5` |
| `pnpm test:h5` | 在生产 H5 构建后执行 [离线回归测试](../tests/h5.cjs)，无需启动 Java |
| `pnpm build:h5dev` | 使用开发接口前缀构建 H5，不开启监听，会覆盖 `dist/h5` |
| `pnpm dev:weapp` | 开发监听，微信开发者工具导入当前项目根目录 |
| `pnpm build:weapp` | 生成微信小程序到 `dist/weapp` |

离线检查覆盖 H5 表单、注册、登录成功和拒绝、后台改名、重试、退出和会话过期。另用真实 Java 服务和隔离 MySQL 验证了 H5、Vue 的共享会话及微信小程序请求模块的独立会话。微信模拟器和手机真机仍需按 [验证步骤](00_启动客户端和验证登录.md) 确认。

本机锁定的 Webpack 5.75 无法识别预编译传入的 `output.environment.asyncFunction`。[config/index.js](../config/index.js) 已关闭依赖预编译。H5 和微信小程序仍可正常编译。生产 H5 构建保留入口体积警告。

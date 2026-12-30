# CWY 客户端

H5 默认打开[足球档案](http://127.0.0.1:10086/)，手机单栏布局，登录入口在页面底部。详见[手机网页说明](AI_Skliis/06_足球档案手机网页.md)。

[项目文档](AI_Skliis/04_Taro模板版项目说明.md) · [本地启动与验证](AI_Skliis/00_启动客户端和验证登录.md) · [接口和代理](AI_Skliis/01_接口和代理.md)

基于 [lexmin0412/taro3-react-template](https://github.com/lexmin0412/taro3-react-template/tree/d5955632ff2a083fee54ea9c535b75713de8674d) 实现，使用 Taro 3.6.32、React 18、TypeScript、NutUI 和 MobX，支持 H5 与微信小程序。

[登录和注册](src/login/index.tsx) → [用户接口](src/shared/services/root/user.service.ts) → [登录状态](src/shared/store/app.ts) → [主界面](src/index/index.tsx)

## 启动

使用 Node.js 18 和 pnpm 8.9.2。当前工作区已安装依赖，直接执行 `pnpm dev:h5` 即可。新环境先执行 `pnpm install --frozen-lockfile --ignore-scripts`。

| 命令 | 用途 |
| --- | --- |
| `pnpm dev:h5` | 启动 [本机 H5](http://127.0.0.1:10086/)，浏览器需手动打开 |
| `pnpm dev:weapp` | 监听编译微信小程序，用微信开发者工具打开工程根目录 |
| `pnpm new` | 生成页面、组件、服务或 MobX 状态文件 |
| `pnpm lint`、`pnpm typecheck` | 检查代码规范和类型 |
| `pnpm build:h5`、`pnpm test:h5` | 先构建生产 H5，再用模拟响应验证页面 |
| `pnpm build:weapp` | 输出到 `dist/weapp` |

本机 Java 服务默认位于 `http://127.0.0.1:8081`。H5 开发代理在 [config/local.js](config/local.js)，微信直接请求 Java。真实注册会写入数据库。需要一起启动和检查三个项目时，见[三端联通操作手册（Taro 模板版）](../AI_Skills/02_三端联通操作手册_Taro模板版.md)。

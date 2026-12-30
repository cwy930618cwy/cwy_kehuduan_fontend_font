# Taro 项目封装参考｜对照 CWY 读源码

**先读 [NervJS/taro-v2ex](https://github.com/NervJS/taro-v2ex)，再读 [lexmin0412/taro3-react-template](https://github.com/lexmin0412/taro3-react-template)。** 前者能看清页面和组件各自该做什么，后者适合拆解一个请求从业务方法到服务器、再返回页面的过程。现项目已经使用第二个模板，建议同时打开 [CWY 项目文档](04_Taro模板版项目说明.md)。

CWY 当前用的是 [Taro 3.6.32、React 18 和 TypeScript](../package.json)。以下选了 3 个业务示例、1 个工程模板和 1 个组件库。仓库名链接到项目首页，源码链接固定到本次查看的提交和行号。版本按各项目的依赖声明标注。以下对比依据各仓库源码。

## 选一个你现在最想解决的问题

| 想解决的问题 | 推荐项目 | 最值得先打开的文件 | 和 CWY 的区别 |
| --- | --- | --- | --- |
| 页面越来越长，哪些代码应该提成组件？ | [NervJS/taro-v2ex](https://github.com/NervJS/taro-v2ex) | [ThreadList](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/src/components/thread_list.tsx#L10-L55) | [Taro ^3.2.10](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/package.json#L21)，React 类组件，项目较早 |
| 请求、业务码和登录失效都写在一个方法里，如何拆？ | [lexmin0412/taro3-react-template](https://github.com/lexmin0412/taro3-react-template) | [DemoService](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/services/root/demo.service.ts#L7-L27) | [Taro 3.6.32](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/package.json#L73)，请求层用类，页面也用 Hooks |
| 进入页面和切回页面，哪些数据要重读？ | [lsqy/taro-music](https://github.com/lsqy/taro-music) | [搜索页](https://github.com/lsqy/taro-music/blob/e729a9aef5797287dc26a37df10c8404641b43d6/src/pages/packageA/pages/search/index.tsx#L39-L88) | [Taro 3.6.20](https://github.com/lsqy/taro-music/blob/e729a9aef5797287dc26a37df10c8404641b43d6/package.json#L39)，项目混用类组件与 Hooks，选读的是类组件 |
| 想了解输入框与按钮的封装 | [jd-opensource/taro-ui](https://github.com/jd-opensource/taro-ui) | [AtInput 属性定义](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/types/input.d.ts#L50-L146) | [组件库声明支持 Taro ≥ 3](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/package.json#L109)，有类组件用例，内部也用函数组件 |
| 注册和登录现在共用一页，什么时候值得拆开？ | [huanghanzhilian/c-shopping-weapp](https://github.com/huanghanzhilian/c-shopping-weapp) | [登录页](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/pages/auth/login/index.jsx#L13-L73) 与 [注册页](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/pages/auth/register/index.jsx#L13-L73) | [Taro 3.6.25](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/package.json#L63)，JSX、Hooks 和 RTK Query |

## 1. taro-v2ex｜把两个页面并排看

**先打开 [首页 Index](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/src/pages/index/index.tsx#L15-L50) 和 [热门页 Hot](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/src/pages/hot/hot.tsx#L15-L46)。** 两个页面分别取最新和热门帖子，最后都把 `threads` 和 `loading` 交给同一个组件。只看其中一页，很难发现为什么值得抽出列表。

接着看 [ThreadList.render()](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/src/components/thread_list.tsx#L25-L56)。它决定显示加载提示还是遍历数据。再点进 [单条帖子 Thread](https://github.com/NervJS/taro-v2ex/blob/132ff4c3ef816dd015c8f456970542fb7448ca67/src/components/thread.tsx#L12-L71)，可以看到标题、作者和点击跳转都跟着单条帖子走。把一个页面拆开以后，每层仍然可以用一句话说清职责。

**回到 CWY**　[登录页](../src/login/index.tsx) 管理表单，[PageContainer](../src/shared/components/page_container/index.tsx) 负责页面布局和公共标题栏。

[UserService](../src/shared/services/root/user.service.ts) 集中声明接口，页面无需单独处理 Cookie。

## 2. taro3-react-template｜从业务方法反向追一次请求

按这个顺序读，先看调用者需要知道什么，再看公共代码承担了什么。

1. [DemoService.getSomething()](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/services/root/demo.service.ts#L7-L27) 只需提供路径和参数。注意它的注释写了 GET，实际调用的是 `this.post()`，阅读时以调用代码为准。
2. [BaseRequest](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/utils/request.ts#L48-L83) 生成通用请求选项，再由 [发送请求的代码](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/utils/request.ts#L111-L148) 交给 Taro。
3. [拦截器注册顺序](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/utils/request.ts#L16-L29) 列出 URL、请求头、参数和响应处理。重点看 [data.interceptor.ts](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/interceptors/data.interceptor.ts#L11-L76) 怎样区分 HTTP 状态、业务码和登录失效。
4. 顺手看一下 [PageContainer](https://github.com/lexmin0412/taro3-react-template/blob/d5955632ff2a083fee54ea9c535b75713de8674d/src/shared/components/page_container/index.tsx#L5-L21)。一层容器就能组合标题栏和页面内容，可对照 CWY 的 [PageContainer](../src/shared/components/page_container/index.tsx) 阅读。

**回到 CWY。** 打开 [BaseRequest](../src/shared/utils/request.ts)，把每段代码按下面三类做标记。

| 代码在决定什么 | 当前例子 | 以后增加第二个业务模块时怎么判断 |
| --- | --- | --- |
| 请求怎么发 | 超时、请求头、HTTP 状态 | 在请求基类和拦截器中维护 |
| 不同平台怎么维持会话 | H5 使用浏览器 Cookie，小程序读写会话 | 集中在一个地方，避免每个模块分别拼请求头 |
| 业务结果代表什么 | 查询当前用户时，未登录可以返回空值 | 留在认证模块，其他接口失败不一定代表没登录 |

CWY 已将模板的成功码改为数字 `1`，微信会话维护见 [header 拦截器](../src/shared/interceptors/header.interceptor.ts)。

## 3. taro-music｜分清首次加载和每次显示

先看 [分包配置](https://github.com/lsqy/taro-music/blob/e729a9aef5797287dc26a37df10c8404641b43d6/src/app.config.ts#L8-L36)，找到 `pages/packageA` 下的搜索页。然后看 [搜索页生命周期](https://github.com/lsqy/taro-music/blob/e729a9aef5797287dc26a37df10c8404641b43d6/src/pages/packageA/pages/search/index.tsx#L39-L88) 和 [搜索历史的存取](https://github.com/lsqy/taro-music/blob/e729a9aef5797287dc26a37df10c8404641b43d6/src/utils/common.ts#L67-L86)。

- `componentDidMount()` 取热搜数据。
- `componentDidShow()` 重新读取本地搜索历史。用户从结果页回来时，历史可能已经变了。
- 跳转前写入历史。去重、排序和存储集中在工具函数里，页面只说要保存哪个关键词。

**回到 CWY**　[usePageShow](../src/shared/utils/hooks.ts) 在页面重新显示时刷新资料。[MobX 状态](../src/shared/store/app.ts) 只采用最新的查询结果。

## 4. Taro UI｜从使用者的角度看输入框和按钮

先读 [类组件里的输入框示例](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/examples/demo/src/pages/form/input/index.tsx#L35-L104)，然后对照 [AtInputProps](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/types/input.d.ts#L50-L146)。重点看调用者能传什么、输入和按确认键后能拿到什么。最后再读内部实现。

- [getInputProps()](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/src/components/input/index.tsx#L17-L47) 统一处理输入类型、密码和禁用状态。
- [handleInput / handleConfirm](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/src/components/input/index.tsx#L84-L120) 把底层输入事件整理成调用者能直接使用的值。
- [AtButton 点击处理](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/src/components/button/index.tsx#L21-L55) 与 [加载状态显示](https://github.com/jd-opensource/taro-ui/blob/d0653307e44015ebf6de382f0a31dab4c9756e15/packages/taro-ui/src/components/button/index.tsx#L83-L105) 分别处理能否点击和如何显示等待状态。

**回到 CWY**　[登录表单](../src/login/index.tsx) 用 React Hooks 管理输入值，校验规则传给 [validator](../src/shared/utils/validator.ts)。

观察同一表单中的 NutUI Button 如何通过 disabled 属性避免重复操作。

## 5. c-shopping-weapp｜比较登录和注册何时要分开

这个项目适合从登录、注册两个真实页面入手，比较表单字段、接口及成功后的动作。

| 按顺序打开 | 看什么 |
| --- | --- |
| [LoginScreen](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/pages/auth/login/index.jsx#L13-L73) 与 [RegisterScreen](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/pages/auth/register/index.jsx#L13-L73) | 登录用邮箱和密码，注册还需要姓名、确认密码，各自使用独立校验规则 |
| [TextField](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/components/common/TextField.jsx#L6-L39) | 两个页面共用输入、事件转换和错误展示 |
| [user.service.js](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/services/user.service.js#L3-L46) | 登录、注册和读取用户信息分别定义 |
| [api.js](https://github.com/huanghanzhilian/c-shopping-weapp/blob/f30a4138194dd1a34b9aa27bfcd1388b9d4f9eb0/src/services/api.js#L5-L47) | 如何将 Taro 请求接到 RTK Query，并统一添加认证头 |

**回到 CWY。** 当前登录和注册都只提交账号与密码，共用一套登录表单 比分成两个高度重复的页面更合适。等注册确实多出验证码、确认密码或独立步骤时，再考虑拆成两个表单，共用输入组件。参考项目用 token，CWY 用 Session，注册成功后还需要重新输入密码登录。

## 如果今天只有半小时

- **前 10 分钟**，并排看 V2EX 首页和热门页，找出两个页面传给 `ThreadList` 的共同参数。
- **中间 10 分钟**，从 `DemoService.getSomething()` 追到 `Taro.request`，再打开 CWY 的 `BaseRequest.request()`，区分公共处理和账号规则。
- **最后 10 分钟**，对照 Taro UI 和 CWY 的输入框，判断“清空密码”“显示密码框”“密码不能为空”分别应该由谁负责。

想继续找项目，可以从 [京东开源社区的 awesome-taro](https://github.com/jd-opensource/awesome-taro) 按 Taro 版本和 React 示例筛选。

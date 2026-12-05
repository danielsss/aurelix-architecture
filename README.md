# Aurelix 架构与 API

源码基线：`18bca30e67166a44ee7f5b59f6014a15d9093a0b`（2026-12-05）。本文档解释已提交代码，不是生产可用性或真实节点验收报告；原工作区部署脚本等 3 个预先存在的未提交文件未纳入。

## 当前入口

- [系统架构](https://danielsss.github.io/aurelix-architecture/index.html)：Control、Agent、Xray、数据面、支付与云采购边界。点击 Web 或 Control 查看文档入口；多目标节点在聚焦面板列出链接。
- [全部 API 文档](https://danielsss.github.io/aurelix-architecture/api-reference.html)：124 个显式 HTTP 路由、Agent 健康 HTTP 服务、6 个 Agent 业务事件及客服实时通道。可按路径、功能、输入字段、错误码、模块及方法筛选。
- [下载单份完整文档](https://danielsss.github.io/aurelix-architecture/api-reference.md)：参数、默认值、约束、返回结构、状态分支、错误与条件、静态调用关系、213 份共享校验定义、158 份共享类型、18 个内部与平台适配模块的 121 个操作签名、源码依据。
- [Control 功能链路](https://danielsss.github.io/aurelix-architecture/control-functions.html)、[配置应用时序](https://danielsss.github.io/aurelix-architecture/control-config-sequence.html)、[Node Agent](https://danielsss.github.io/aurelix-architecture/agent-architecture.html)。
- [订单、付款与交付](https://danielsss.github.io/aurelix-architecture/commerce-architecture.html)、[IP 限制阅读页](https://danielsss.github.io/aurelix-architecture/ip-limits.html)、[IP 限制图谱](https://danielsss.github.io/aurelix-architecture/ip-limits-flow.html)。

## 方法与边界

HTTP 清单与实际注册函数逐项对照。输入从当前源码 Zod 校验器生成，校验后的类型和不能用 JSON Schema 表达的规则另列；响应结构由 TypeScript 推导，不能冒充服务器强制校验。每个接口关联 handler、静态可解析的本项目调用节点与原始守卫条件；依赖注入接口、动态平台错误和后台边界不能由静态图穷尽，跨后台链路另有功能说明。文档没有业务 API 调用能力。

调用与类型数据下载：`api-data.json`；入口规则：`api-introduction.json`。结构数据中的局部响应 `$ref` 从文档根级 `$defs` 解析。API 阅读器依赖 `api-guide.js`、`api-guide.css` 及上述 JSON；应一起部署。GitHub 源码链接固定到同一基线，私有仓库的访问仍需权限。发布内容不包含完整应用源码、工作树快照、凭据或本地验收收据。

SSH 登记不等于安装；期望配置保存、最终 ACK、应用版本、Agent 连接、Xray 健康与真实客户端连通分别记录。用量 ACK 表示持久批次接收，不表示投影或钱包结算完成。在线 IP 的 null、确认空快照、过期与部分覆盖分开。付款、权益、资源采购、SSH 与交付就绪分开；DryRun 不生成虚假可用节点。

## 图谱源文件

`overview.architecture.json`、`agent.architecture.json`、`commerce.architecture.json`、`configuration.sequence.json`、`ip-limits.workflow.json` 可用 Archify 3.3.0 重新生成；源码引用固定基线。发布前通过源码引用、结构、provenance 和真实 Chrome 浏览器验收。API 阅读器另验全量选择、搜索、筛选、Schema 展开、返回导航和移动视口。

## 历史快照

`architecture-2026-11-19.html` 和 `architecture-2026-11-26.html` 只供历史参考，可能含已被替代的功能与链路。旧版 Control/IP 样式和数据文件保留以避免破坏既有历史资源，但当前页面不载入它们。

## 发布

GitHub Pages 使用 `main:/`，`.nojekyll` 禁用 Jekyll。只提交文档站文件，推送后确认 Pages 构建成功，再核对线上 HTML、JSON、脚本、样式与本地字节一致。文档发布不部署 Aurelix 服务，不升级节点。

图谱使用 [Archify](https://github.com/tt-a1i/archify)。历史阅读布局改编自 [unslop](https://heydamir.design/unslop)，CC BY 4.0。

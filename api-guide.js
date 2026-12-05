'use strict';
(async function () {
  const el = (id) => document.getElementById(id);
  const escape = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const pre = (s) => `<pre>${escape(typeof s === 'string' ? s : JSON.stringify(s, null, 2))}</pre>`;
  const [d, intro] = await Promise.all([fetch('api-data.json').then((r) => { if (!r.ok) throw Error('文档数据载入失败'); return r.json(); }), fetch('api-introduction.json').then((r) => r.json())]);
  const src = (s) => `<a href="https://github.com/danielsss/aurelix/blob/${d.revision}/${escape(s.path)}#L${s.line}${s.endLine ? '-L' + s.endLine : ''}" target="_blank" rel="noopener">${escape(s.path)}:${s.line}</a>`;
  const table = (heads, rows) => `<div class="table-wrap"><table><thead><tr>${heads.map((x) => `<th>${escape(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => '<tr>' + r.map((s) => `<td>${s}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`;
  const detail = (title, body, open = false) => `<details${open ? ' open' : ''}><summary>${escape(title)}</summary>${body}</details>`;
  function resolve(s) { return s?.$ref?.startsWith('#/$defs/') ? (d.$defs[s.$ref.slice(8)] ?? s) : s; }
  function fields(schema) {
    const rows = [];
    function walk(s, prefix, req, level, ancestors) {
      const ref = s?.$ref; s = resolve(s);
      if (!s) return;
      if (ancestors.has(ref) && ref) { rows.push([escape(prefix), escape('递归 ' + ref), req ? '是' : '否', '见结构定义']); return; }
      const next = new Set(ancestors); if (ref) next.add(ref);
      if (s.properties && level < 5) {
        for (const [name, value] of Object.entries(s.properties)) walk(value, prefix ? prefix + '.' + name : name, (s.required ?? []).includes(name), level + 1, next);
      } else {
        const type = s.type ?? (s.anyOf ? s.anyOf.map((x) => x.type ?? x.const ?? x.$ref?.split('/').at(-1) ?? '联合').join(' | ') : s.enum ? 'enum' : s['x-typescript'] ?? '见定义');
        const notes = Object.entries(s).filter(([k]) => !['type', '$schema', '$defs', 'properties', 'required', 'items'].includes(k)).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('; ');
        rows.push([`<code>${escape(prefix || 'value')}</code>`, escape(type), req ? '是' : '否', escape(notes)]);
        if (s.type === 'array' && s.items && level < 4) walk(s.items, prefix + '[]', true, level + 1, next);
      }
    }
    walk(schema, '', true, 0, new Set());
    return table(['字段', '类型', '必填', '约束 / 默认值'], rows);
  }
  let view = location.pathname.endsWith('control-functions.html') ? 'flow' : 'http';
  let current = location.hash.slice(1) || null;
  const searchText = new Map(d.routes.map((r) => [r.id, [r.method, r.url, r.title, r.auth, JSON.stringify(r.inputs), JSON.stringify(r.errorBranches), JSON.stringify(r.statuses)].join(' ').toLowerCase()]));
  const general = intro.preface.split('## 公共请求规则')[1].split('## 状态码与完成语义')[0];
  el('intro').innerHTML = `<p class="note">以已提交源码 ${escape(d.revision)} 为准；不包含原工作区已有的部署脚本等 3 个未提交文件。此页面只阅读文档，不请求业务 API。</p><ul>${general.split('\n- ').slice(1).map((s) => `<li>${escape(s.trim())}</li>`).join('')}</ul><p>200 请求完成；201 记录已创建；202 异步任务已接收；204 无响应体；302 附件跳转。具体错误码与条件见各接口。</p><p><strong>保存成功 ≠ 配置已应用 ≠ Xray 健康 ≠ 客户端可用。</strong>ACK 超时是结果未知。输入以当前 Zod 校验为依据；输出为静态类型推导。JSON Schema 不能覆盖 refine 等运行规则，详见完整下载文档。源码链接可能需要私有仓库权限。</p>`;
  for (const [key, label] of Object.entries(d.labels)) { const o = document.createElement('option'); o.value = key; o.textContent = label; el('group').append(o); }
  function methodBlock(m) {
    return `<h3>${escape(m.name)}</h3><p>${src({ path: m.path, line: m.line, endLine: m.endLine })}</p>` + table(['调用', '目标', '条件'], m.calls.map((c) => [`<code>${escape(c.expression)}</code>`, src(c.source), escape(c.condition)])) + detail('条件分支', table(['条件', '依据'], m.branches.map((b) => [escape(b.condition), src(b.source)]))) + detail('错误与状态映射', pre({ errors: m.errors, statuses: m.statuses })) + detail('领域返回分支与动态状态来源', pre(m.returns));
  }
  function renderHttp(r) {
    const pathParams = [...r.url.matchAll(/:([A-Za-z]+)/g)].map((m) => m[1]);
    let html = `<h2><span class="badge">${r.method}</span>${escape(r.url)}</h2><p>${escape(r.title)}</p><p><strong>权限：</strong>${escape(r.auth)}</p><p><strong>路由限制：</strong><code>${escape(r.options)}</code></p><p>${src(r.route)} → ${src(r.handlerSource)}</p><p class="note">${escape(r.flow)}</p>`;
    html += '<h3>输入参数</h3>' + (pathParams.length ? `<p>路径占位符：${pathParams.map((p) => `<code>${escape(p)}</code>`).join('、')}，约束见 params 校验。</p>` : '');
    html += r.inputs.length ? r.inputs.map((x) => `<h4>${escape(x.in)} · <code>${escape(x.expression)}</code></h4>${fields(x.schema)}${detail('完整输入 Schema 与转换后类型', pre(x.schema) + pre(x.outputType))}<p>${src(x.source)}</p>`).join('') : '<p>无显式请求体或查询 schema；Header / Cookie / 原始内容与权限规则见下方。</p>';
    html += detail('请求 Header / Cookie 读取及响应头', pre({ reads: r.accesses, responseHeaders: r.headers }));
    html += '<h3>HTTP 状态与响应</h3><p>以下为 handler 直接返回分支；此前 reply.code 设置和业务 catch 决定实际状态。全局鉴权、校验及解析错误见页首。</p>';
    html += table(['状态表达式', '触发条件', '依据'], r.statuses.map((s) => [escape(s.status), escape(s.condition), src(s.source)]));
    html += r.returns.map((s) => detail(`${s.kind} · ${s.status} · ${s.condition}`, `<p>${src(s.source)}</p>${fields(s.schema)}${detail('完整响应结构', pre(s.schema))}${detail('返回表达式与推导类型', pre(s.expression) + pre(s.type))}`)).join('');
    html += '<h3>服务错误与条件</h3><p>以下是静态可达方法里的错误；部分由业务 catch 转换，普通 Error 可进入全局错误处理，不代表每条错误直接透传。输入校验的 400 和会话错误另外适用。</p>' + table(['错误类 / 参数', '条件', '位置'], r.errorBranches.map((e) => [`<code>${escape(e.error + '(' + e.arguments.join(', ') + ')')}</code>`, escape(e.condition), src(e.source)]));
    html += '<h3>调用链与业务分支</h3><p>按可解析的调用节点展示；每个节点展开后列出实际调用边和守卫。节点顺序不是无条件顺序执行，后台后续流程见上方链路说明。</p>';
    html += r.chain.map((f) => detail(f.name, methodBlock(d.methods[f.id]))).join('');
    return html;
  }
  function renderSocket(e) {
    if (e.id === 'agent-health') return '<h2>Agent 健康 HTTP 服务</h2><p>Agent 使用 node:http createServer，固定监听容器内 127.0.0.1:9090，对收到的任意方法和路径返回 200、Content-Type: application/json、{"ok":true}。不做路径过滤，不能将它写成 /health 专属路由；只证明 HTTP 进程可响应。</p><p>' + src({ path: 'apps/node-agent/src/main.ts', line: 83, endLine: 117 }) + '</p>';
    if (e.id === 'support-events') return `<h2>客服实时通道</h2><p>Socket.IO path=/api/agent/socket.io，命名空间 /support，使用 active 账户的 aurelix_account Cookie。加入 user:{userId} 房间，只推送事件，无自定义写操作 ACK。SSE 为 GET /api/account/support/events，25 秒注释心跳，event=type，data=完整 JSON；断线清理订阅。</p><p>${src({ path: 'apps/control/src/modules/support/realtime.ts', line: 34, endLine: 94 })}</p>${fields(d.schemaRegistry.find((s) => s.name === 'supportStreamEventSchema').schema)}${pre(d.schemaRegistry.find((s) => s.name === 'supportStreamEventSchema').schema)}`;
    return `<h2>${escape(e.event)}</h2><p>${escape(e.direction)}；Socket.IO 业务事件，不是 HTTP 路由。</p><p>path=/api/agent/socket.io，websocket-only；握手 {nodeId, token, protocolVersion:1}。统一信封与 ACK，requestId 必须匹配。确认 5 秒、配置最终 ACK 60 秒、状态 ACK 10 秒；超时为结果未知。完整幂等、重试、采集频率及持久化规则见下载文档。</p><p class="note">${escape(e.details.meaning)} ACK 超时：${e.details.timeoutMs / 1000} 秒。</p>${detail("逐事件错误与执行条件", table(["错误码 / 表达式", "条件", "依据"], e.details.codeBranches.map((b) => [escape(b.code), escape(b.condition), src(b.source)])))}<h3>${escape(e.input)}</h3>${fields(e.request)}${detail('完整请求 Schema', pre(e.request))}<h3>${escape(e.output)}</h3>${fields(e.response)}${detail('完整 ACK Schema', pre(e.response))}<p>${src({ path: 'packages/contracts/src/socket.events.ts', line: 1, endLine: 197 })}</p>`;
  }
  function renderIntegration(item) { return `<h2>${escape(item.title)}</h2><p>项目实际使用的适配器签名、参数与返回类型；第三方平台未使用的接口不在本节范围内。gRPC 错误、进程退出及 HTTP 状态分开。动态 SDK 返回对象保留原类型。</p><p><code>${escape(item.file)}</code></p>` + item.operations.map((o) => detail(o.name, `<p>${src(o.source)}</p>` + table(['参数', '类型', '可省略 / 默认'], o.parameters.map((p) => [escape(p.name), pre(p.type), escape(p.optional ? ('是 / ' + (p.default ?? 'undefined')) : '否')])) + '<h3>返回类型</h3>' + pre(o.returns) + '<h3>平台调用与实参</h3>' + pre(o.calls) + detail('条件、状态与错误转换', pre({conditions:o.conditions,errors:o.errors})))).join('') + detail('局部类型', pre(item.types)); }
  function items() {
    if (view === 'http') return d.routes;
    if (view === 'socket') return [...d.socketEvents.map((e, i) => ({ ...e, id: 'socket-' + i, title: e.event })), { id: 'support-events', title: '客服 Socket / SSE' }, { id: 'agent-health', title: 'Agent 健康 HTTP 服务' }];
    if (view === 'integration') return d.integrations;
    if (view === 'schema') return d.schemaRegistry.map((s, i) => ({ ...s, id: 'schema-' + i, title: s.name }));
    return Object.entries(d.flows).map(([group, flow]) => ({ id: 'flow-' + group, title: d.labels[group], group, flow }));
  }
  function show(item) {
    current = item.id;
    history.replaceState(null, '', '#' + item.id);
    el('detail').innerHTML = view === 'http' ? renderHttp(item) : view === 'socket' ? renderSocket(item) : view === 'integration' ? renderIntegration(item) : view === 'schema' ? `<h2>${escape(item.name)}</h2>${fields(item.schema)}${detail('完整 JSON Schema', pre(item.schema), true)}` : `<h2>${escape(item.title)}</h2><p class="note">${escape(item.flow)}</p><h3>相关 HTTP 接口</h3>${table(['方法', '路径', '功能'], d.routes.filter((r) => r.group === item.group).map((r) => [r.method, `<a href="api-reference.html#${r.id}"><code>${escape(r.url)}</code></a>`, escape(r.title)]))}<h3>图谱</h3><p><a href="index.html">系统总览</a> · <a href="agent-architecture.html">Agent 运行时</a> · <a href="control-config-sequence.html">配置时序</a> · <a href="commerce-architecture.html">支付交付</a> · <a href="ip-limits-flow.html">IP 限制</a></p>`;
    for (const b of el('list').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.id === current));
  }
  function render() {
    const q = el('q').value.trim().toLowerCase(), group = el('group').value, method = el('method').value;
    const all = items();
    const filtered = all.filter((r) => (!q || (view === 'http' ? searchText.get(r.id) : JSON.stringify(r).toLowerCase()).includes(q)) && (view !== 'http' && view !== 'flow' || !group || r.group === group) && (view !== 'http' || !method || r.method === method));
    el('list').replaceChildren();
    el('count').textContent = `${filtered.length} / ${all.length} 条`;
    for (const r of filtered) { const b = document.createElement('button'); b.dataset.id = r.id; b.innerHTML = r.method ? `<small>${r.method} · ${escape(d.labels[r.group])}</small><code>${escape(r.url)}</code><span>${escape(r.title)}</span>` : escape(r.title); b.addEventListener('click', () => show(r)); el('list').append(b); }
    if (filtered.length) show(filtered.find((r) => r.id === current) ?? filtered[0]); else el('detail').innerHTML = '<h2>没有匹配条目</h2><p>请缩短关键词或清空筛选。</p>';
    for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  }
  for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => { view = b.dataset.view; current = null; el('q').value = ''; render(); });
  for (const id of ['q', 'group', 'method']) el(id).addEventListener(id === 'q' ? 'input' : 'change', render);
  if (current?.startsWith('socket-') || ['agent-health', 'support-events'].includes(current)) view = 'socket';
  if (current?.startsWith('integration-')) view = 'integration';
  if (current?.startsWith('schema-')) view = 'schema';
  if (current?.startsWith('flow-')) view = 'flow';
  window.addEventListener('hashchange', () => { current = location.hash.slice(1); view = current.startsWith('http-') ? 'http' : current.startsWith('socket-') || ['agent-health', 'support-events'].includes(current) ? 'socket' : current.startsWith('schema-') ? 'schema' : current.startsWith('integration-') ? 'integration' : current.startsWith('flow-') ? 'flow' : view; el('q').value = ''; el('group').value = ''; el('method').value = ''; render(); });
  render();
})().catch((e) => { document.getElementById('detail').textContent = '载入失败：' + e.message + '。请刷新或下载完整 Markdown 文档。'; });

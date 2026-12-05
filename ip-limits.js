'use strict';
const cases = {within: ['名额内', '上限 2；新鲜完整观测为 A、B。两者占用名额，无超限规则。'],grace: ['超限宽限', '上限 2；A、B 已占用名额，C 首次出现。C 进入 60 秒宽限，此时尚不阻断。'],blocked: ['宽限后新观测', '上限 2；A、B 仍占用名额。当前时间及新观测 collectedAt 均覆盖 C 的宽限终点，C 加入持久阻断名单，随后等待配置下发与 ACK。'],unknown: ['观测未知', '相关节点数据缺失、陈旧或采集不可用。保留已有名额、宽限和阻断决策；不把人数置零，也不凭过期观测新增阻断。']};
function showCase(key) { const item = cases[key]; const target = document.getElementById('case'); target.replaceChildren(); const title = document.createElement('h3'); title.textContent = item[0]; const body = document.createElement('p'); body.textContent = item[1]; target.append(title, body); for (const button of document.querySelectorAll('[data-case]')) button.setAttribute('aria-pressed', String(button.dataset.case === key)); }
for (const button of document.querySelectorAll('[data-case]')) button.addEventListener('click', () => showCase(button.dataset.case));
showCase('within');

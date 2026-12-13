# Aurelix Architecture

[Open the system overview](https://danielsss.github.io/aurelix-architecture/)

The current overview, Control guide, Agent architecture, configuration sequence, commerce architecture and IP-limit workflow were regenerated from application commit **`cf8c542796b145339f21585be5c0d6203395e0e2`** on **2026-12-14**. They describe committed implementation, not production state. Uncommitted application release-workflow, version and release-test changes are excluded. No application files or production services were changed by this documentation publication.

## Pages

1. [Overall architecture](https://danielsss.github.io/aurelix-architecture/): Web, modular Control, MongoDB, Redis, external integrations, independent Agent/Xray containers, client subscription delivery and proxy traffic. Click Control for operation details or Node Agent for its implementation diagram.
2. [Control operations and mechanisms](https://danielsss.github.io/aurelix-architecture/control-functions.html?from=index.html): 46 searchable operations and 142 steps. Each describes actual execution, state boundaries, Xray impact, completion evidence, failure diagnosis and pinned source references. Backend-only API capabilities are distinguished from available Dashboard buttons.
3. [Node Agent architecture](https://danielsss.github.io/aurelix-architecture/agent-architecture.html): six business events, configuration validation and recovery, routing/users/inbound/port adapters, three independent observation loops, local JSON state and SQLite usage outbox.
4. [Configuration sequence](https://danielsss.github.io/aurelix-architecture/control-config-sequence.html): save and asynchronous acceptance, final application ACK, independent status reporting and Web polling.
5. [IP limits](https://danielsss.github.io/aurelix-architecture/ip-limits.html): four explanatory scenarios, per-membership limits, observation coverage, grace, persistence, routing application and confirmation. The [native workflow](https://danielsss.github.io/aurelix-architecture/ip-limits-flow.html) now has committed source references. The editable specification is `ip-limits.workflow.json`.

The November 26 historical overview is also retained. The [November 19 overview](https://danielsss.github.io/aurelix-architecture/architecture-2026-11-19.html) is retained as history. It is obsolete, including its former HTTP status-reporting path. Other superseded content is available through Git history.

[Commerce architecture](https://danielsss.github.io/aurelix-architecture/commerce-architecture.html) expands the three paid-order delivery branches.

The pre-existing [API reader](https://danielsss.github.io/aurelix-architecture/api-reference.html), [single-file reference](https://danielsss.github.io/aurelix-architecture/api-reference.md), `api-data.json`, `api-introduction.json`, and their CSS/JS are preserved byte-for-byte from the remote publication. They remain explicitly pinned to **`18bca30e67166a44ee7f5b59f6014a15d9093a0b` (2026-12-05)**. They were not regenerated or relabelled as the current API contract in this architecture-only update. The current Control guide is the source-backed operation explanation for December 14.

## Changes in the current snapshot

Control includes Stripe payments, billing subscriptions, refunds/disputes, durable orders and fulfillment, shared and dedicated plans, cloud procurement, shared traffic wallets, coupons, membership cancellation, batch Agent upgrades, cloud observations, account verification/OAuth, support and help publishing. These are modules and loops inside Control, not newly implied microservices.

- Adding a node registers it and starts verification; manual deployment follows separately. Automated dedicated-order fulfillment is a different path with frozen cloud and provisioning context.
- Shared-order business delivery `ready` does not wait for each node grant. Dedicated delivery additionally verifies its member/node identity, authorization targets, current revision and node health. Payment, entitlement, fulfillment and runtime readiness must be read separately.
- Each membership uses its own UTC monthly quota before consuming the account's shared traffic wallet. Wallet balance persists across months. Exhaustion does not automatically purchase traffic or charge Stripe; quota soft pause and restoration use configuration reconciliation.
- Online-IP observation is independent of status and usage. IP limits apply per membership, persist decisions before publication, distinguish unknown coverage from zero, and do not guarantee immediate termination of existing connections.
- Node deletion stores a permanent removal marker, rejects pool/task conflicts, removes management access and resumes local cleanup. It does not uninstall remote containers or destroy cloud/DNS resources.

The Agent initiates WSS; there is no HTTP fallback for Agent business messages. Support Web currently uses authenticated SSE; the server also exposes a separate `/support` Socket namespace. These website-account channels are distinct from node-token transport.

## Evidence and limits

Native diagrams are generated with Archify 3.3.0 and have source, structure, provenance and browser checks. Repository references pin committed source files and line ranges; source links require access to the private application repository. Control guide references were checked against committed bytes. Static page interactions and resource/navigation checks do not constitute real Stripe, cloud procurement, SSH, DNS, Agent upgrade, VPS or third-party client acceptance. The guide only changes its own visible content and never calls management APIs.

Application source, credentials, local source snapshots and diagnostic receipts are excluded from the public site. External integrations and automatic tasks are conditional on actual configuration; a capability in code does not prove it is enabled in production.

## Publishing

GitHub Pages serves `main:/`. Keep the overall architecture at `index.html`, the Control reader at `control-functions.html` and Agent details at `agent-architecture.html`. Deploy the Control HTML, `control-data.js`, `control-guide.js`, `control-guide.css` and `control-config-sequence.html` together. Keep the IP reader, CSS, JS, native flow and JSON together. Preserve links and return navigation. `.nojekyll` disables Jekyll.

The existing Control reading layout was adapted using [unslop by Damir Sokolovsky](https://heydamir.design/unslop), licensed under CC BY 4.0. Editable diagram specifications are `overview.architecture.json`, `agent.architecture.json`, `commerce.architecture.json`, `configuration.sequence.json` and `ip-limits.workflow.json`. Native diagrams use [Archify](https://github.com/tt-a1i/archify).

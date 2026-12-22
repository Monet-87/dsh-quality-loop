<img src="icon.png" width="88" align="right" alt="Silbao">

# Silbao AI Quality Assistant

**Quality Loop · Full DSH plugin v0.14.1** · [中文](README.md) · [Apache-2.0](LICENSE) · [Third-party notices](NOTICES.txt)

Check model outputs with executable examples, local recomputation and one targeted repair. Keep passing work intact and avoid regenerating an entire deliverable.

## Install

Open **Plugins → Add plugin** in DeepSeek Harness, paste this Git URL, review the source and confirm. Disable Lite first if installed. No custom index is needed.

```text
https://github.com/Monet-87/dsh-quality-loop.git#v0.14.1
```

The plugin appears as **Silbao AI Quality Assistant**. Its package name remains `dsh-quality-loop`. This is an independently maintained community plugin.

<details>
<summary>Optional: browse versions with a custom index</summary>

```text
https://raw.githubusercontent.com/Monet-87/dsh-quality-loop/main/index.json
```

</details>

The full DSH plugin is free and open source. Model usage may incur provider charges. The separately packaged WorkBuddy skill is a paid distribution at CNY 10/month.

## Run locally

```sh
git clone https://github.com/Monet-87/dsh-quality-loop.git
cd dsh-quality-loop
npm run demo
npm test
python examples/refunds.py
python examples/check.py
```

Use Node.js 22 with WebAssembly and Python 3.11 with SQLite for the Python examples. No API key is required. [Source map](docs/architecture.md) · [Integration](docs/integration.md) · [SQL example](docs/walkthrough.md)

## Try a SQL counterexample

Run `node examples/refund-check.mjs --html` from the repository root. Open `refund-check.html`. The [example](examples/refund-check.mjs) calls `quality_execute` with two fixed queries against an in-memory SQLite database. The first query counts one sale twice. The corrected query passes both the original and reversed row order. This offline check uses Python 3.11 with SQLite. Set `QUALITY_PYTHON` to the interpreter path if `python` is unavailable.

![Offline report showing the duplicate charge and passing correction](docs/refund-check.png)

## Execution model


1. **Plan.** The host supplies the model ID, task, checks and budget. The planner can preserve the original request, ask the model for a short program or solve a fully specified finite problem locally.
2. **Check.** Run the relevant program, query or module examples. An object with the right fields earns a structural check. A stronger claim requires an independent reference or test.
3. **Repair once.** Return a concrete failure and keep unaffected modules when possible. Rerun related checks after the edit. Stop if evidence or budget runs out.

For a bounded problem, two independent searches must agree on the feasible count, objective and selected vector. Both searches depend on the same input constraints. Neither can recover a business rule left out of the request.

## What the held-out results show

![Held-out passes for native, v0.13.0 and v0.14.0 on 80 trials per model.](docs/held-out.svg)

| Model | Native | v0.13.0 | v0.14.0 | Total tokens vs native | Mean time vs native |
| --- | ---: | ---: | ---: | ---: | ---: |
| DeepSeek Flash | 36/80 | 55/80 | 74/80 | −27.59% | +2.15% |
| Kimi K3 | 37/80 | 55/80 | 73/80 | −21.10% | +18.15% |
| Kimi K3.1 Pro | 65/80 | 63/80 | 71/80 | −32.51% | −8.89% |

The study covered 200 synthetic tasks in ten families. We used 160 to tune the strategy, then froze the packages and ran the remaining 40 twice. Identical requests within the same model, task and round shared a response. Codex with GPT-6.3 Astra passed 80/80 in batches under a different inference setup.

**What changes without direct local solving?** Remove 24 trials per model. Flash goes from 30 to 50 passes out of 56, K3 from 31 to 49, and K3.1 Pro from 45 to 47. Mean time rises by 27.83%, 43.64% and 29.14%, respectively. On the 24 held-out coding and SQL trials per model, each model matched its own native pass count. Test the mix your users actually run.

Across all 1,200 paired trials, cases where a correct native answer became incorrect fell from 58 in v0.13.0 to 5 in v0.14.0. Only 45 of 85 repair attempts passed. With a 4,096-token limit, K3.1 Pro passed none of its eight held-out multi-file trials.

[Recompute the totals from the CSV](docs/benchmarks.md) using the Python snippet at the end of the report. The aggregate data supports arithmetic checks. Raw prompts, hidden tests and model responses are private. These measurements cover the extracted runtimes. Desktop invocation rates and long-term learning remain untested.

[Report a reproducible issue](https://github.com/Monet-87/dsh-quality-loop/issues) with a minimal synthetic input, expected result, observed result and version. Omit credentials and customer records.

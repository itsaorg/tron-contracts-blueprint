<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# ⛓️ TRON Contracts Blueprint (`@itsaorg/tron-contracts-blueprint`)

A GitHub template and an `npx` init CLI for TRON smart contracts in Solidity. It is derived from [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) and keeps its `.devenv` scripts, Husky, Changesets, Git Flow and `npm run check`. It adds Hardhat 2 with tron-solc through `@openzeppelin/hardhat-tron`, a local TRON node in Docker, numbered migrations with multisig proposals, generated ABIs, a per-network address book, energy sponsorship settings, and a typed TypeScript package with bigint reads and unsigned transaction builders.

A minimal TRC-20, `ExampleToken`, runs through every stage, so each script has something real to compile, deploy and test. Replace it with your own contracts.

---

## 📑 Table of Contents

- [⛓️ TRON Contracts Blueprint (`@itsaorg/tron-contracts-blueprint`)](#️-tron-contracts-blueprint-itsaorgtron-contracts-blueprint)
  - [📑 Table of Contents](#-table-of-contents)
  - [🚀 1. Quick Start With the Init CLI](#-1-quick-start-with-the-init-cli)
  - [🌳 2. Where the Blueprint Sits](#-2-where-the-blueprint-sits)
  - [🧱 3. Contracts](#-3-contracts)
  - [🚚 4. Migrations](#-4-migrations)
  - [🐳 5. Local TRON Node](#-5-local-tron-node)
  - [📦 6. Package](#-6-package)
  - [⚡ 7. Energy Sponsorship](#-7-energy-sponsorship)
  - [🔒 8. Rules Every Project Keeps](#-8-rules-every-project-keeps)
  - [🌱 9. Creating a Project From It](#-9-creating-a-project-from-it)
  - [🧭 10. Scripts](#-10-scripts)
  - [🧪 11. CI](#-11-ci)
  - [🚀 12. Release](#-12-release)
  - [🌿 13. Git Flow](#-13-git-flow)
  - [📁 14. Layout](#-14-layout)
  - [📄 15. License](#-15-license)

---

## 🚀 1. Quick Start With the Init CLI

```bash
npx @itsaorg/tron-contracts-blueprint init my-contracts
```

The CLI asks for the name, description, author and GitHub repository, then downloads this template at the tag that matches the CLI's version. It copies the files, sets the identity in `package.json`, `NOTICE` and `CITATION.cff`, starts a git repository on `develop`, and runs `npm run setup`. A project made from it is private: its `package.json` gets `"private": true` and has no `cli/` folder.

Running it again in the same folder is safe. Files that already match are left alone, files you changed are kept, and `--force` overwrites them.

```mermaid
flowchart LR
    A["🧑 npx @itsaorg/tron-contracts-blueprint init my-contracts"]:::step --> B["❓ name · description · author · repo"]:::step
    B --> C["⬇️ git clone --depth 1 v&lt;version&gt;"]:::step --> D["📄 copy files · set identity"]:::step
    D --> E["🌿 git init · main → develop"]:::step --> F["🧰 npm run setup"]:::step --> G["✅ npm run check"]:::done

    classDef step fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef done fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| Flag                            | What it does                                       |
| :------------------------------ | :------------------------------------------------- |
| `-y`, `--yes`                   | Takes the defaults and fails instead of asking.    |
| `--name`, `--description`       | Sets the package name and description.             |
| `--author`, `--repo <o/r>`      | Sets the author and the GitHub repository.         |
| `--force`                       | Overwrites files you changed.                      |
| `--dry-run`                     | Reports what it would do and writes nothing.       |
| `--no-git`, `--no-install`      | Skips `git init` or `npm run setup`.               |
| `--ref <tag>`, `--source <dir>` | Uses another tag, or a local copy of the template. |

The CLI in `cli/` is compiled from `ts-blueprint`'s `src/cli` with `npm run cli:export` there. It is not edited in this repository.

You need Node.js 26 and Docker (for the local TRON node). After the CLI finishes:

```bash
npm run tron:node:start         # local TRON node on 127.0.0.1:9090
npm run migrate:up -- tre       # deploy ExampleToken on it
npm run check                   # the full gate, same as CI
```

## 🌳 2. Where the Blueprint Sits

The blueprint gives the tooling, this template adds the TRON contract pipeline, and each project adds its own contracts.

```mermaid
flowchart LR
    BP["📦 itsaorg/ts-blueprint<br/>.devenv · Husky · Changesets · Git Flow · init CLI"]:::blueprint
    TPL["⛓️ itsaorg/tron-contracts-blueprint<br/>Hardhat 2 · tron-solc · TRE · migrations · ABIs"]:::template
    P1["🪙 your token contracts"]:::project
    P2["🏦 your protocol contracts"]:::project

    BP --> TPL
    TPL --> P1
    TPL --> P2

    classDef blueprint fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef template fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef project fill:#dcfce7,stroke:#16a34a,color:#14532d
```

## 🧱 3. Contracts

Sources live in one folder per suite under `contracts/<suite>/`, with test-only harnesses in `contracts/<suite>/mocks/` (never shipped). `hardhat.config.cjs` compiles them with tron-solc 0.8.26, optimizer 200 runs, Cancun and `viaIR`, the settings `@openzeppelin/tron-contracts` and the Tronscan verification bundle use.

| Contract       | Where                                | What it is                                                                                            |
| :------------- | :----------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `ExampleToken` | `contracts/example/ExampleToken.sol` | A TRC-20 on OpenZeppelin's `TRC20`: name, symbol, 6 decimals, a fixed supply minted once to a holder. |

```mermaid
flowchart LR
    SOL["🧱 contracts/&lt;suite&gt;/*.sol"]:::src --> C["⚙️ npm run hardhat:compile<br/>tron-solc 0.8.26"]:::run
    C --> A[("artifacts/ · types/typechain/")]:::out
    A --> ABI["🧬 npm run abi:generate<br/>src/abi/*.ts"]:::gen
    DEP["📒 deployments/*.json"]:::out --> ABI
    A --> T["🧪 npm run hardhat:test<br/>on the local node"]:::gen

    classDef src fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef run fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef out fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef gen fill:#dcfce7,stroke:#16a34a,color:#14532d
```

To add a suite: put the contracts in `contracts/<suite>/`, add a row for each shipped ABI to `SHIPPED` in `.devenv/deps/abi/generate.mjs`, add the contract names to `src/types/contract-name.ts` and `deployments/*.json`, write the migration with `npm run migrate:new -- <suite>-<step>`, and add tests in `tests/hardhat/`. `@openzeppelin/hardhat-tron` runs one tron-solc version per Hardhat run, so a suite on another compiler needs its own config and its own artifacts folder.

## 🚚 4. Migrations

Each file in `migrations/` is one ordered step, named `NNN-kebab-name.ts` (001, 002, ... with no gap). It default-exports `defineMigration({ description, run })`, and `run` may only `deploy`, `call`, read an earlier `address`, and read an `account` or `amount` from `migrations/params/<network>.json`.

```ts
export default defineMigration({
  description: "Deploy ExampleToken(holder, initialSupply).",
  async run(ctx) {
    await ctx.deploy("ExampleToken", [await ctx.account("holder"), ctx.amount("initialSupply")]);
  },
});
```

| Network           | How migrations run                                                                                                                                                                               |
| :---------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tre`             | Live, from the TRE dev key, on the `tron-tre` container. Each migration is recorded in `deployments/tre.json` (git-ignored) before the next one starts.                                          |
| `nile`, `mainnet` | `migrate:propose` writes `proposals/<network>/NNN-name.json` with unsigned steps and bytecode hashes. After the multisig executes one, `migrate:record` adds it to `deployments/<network>.json`. |

```mermaid
sequenceDiagram
    autonumber
    actor M as 🧑‍💻 maintainer
    participant P as 📄 proposals/&lt;network&gt;
    participant S as 🔐 multisig + timelock
    participant B as 📒 deployments/&lt;network&gt;.json

    M->>P: npm run migrate:propose -- mainnet
    P->>S: unsigned steps + bytecode sha256
    Note over S: signers check the hashes against their own build
    S-->>M: executed, addresses on chain
    M->>B: npm run migrate:record -- mainnet 001 ExampleToken=T...
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Pending
    Pending --> Applied: migrate:up or migrate:record
    Applied --> Refused: file edited (sha256 changed)
    Refused --> Applied: revert the edit

    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    class Pending pending
    class Applied ok
    class Refused bad
```

`deployments/<network>.json` keeps, like tronbox's Migrations contract, the list of applied migrations with the sha256 of each file. The runner refuses to go on when an applied file was edited: an applied migration is history, so a change is a new numbered file. A param that is not decided yet is `null`, and any migration that reads it stops, so a proposal never carries a guessed account or amount. Amounts in params are decimal strings and become `bigint` before they reach a contract. The Hardhat tests deploy through the same migrations, so the deploy path is tested on every run.

## 🐳 5. Local TRON Node

```mermaid
flowchart LR
    start["▶️ npm run tron:node:start"]:::run --> node["🐳 tron-tre<br/>tronbox/tre · port 9090"]:::node
    node --> up["🚚 migrate:up -- tre"]:::use
    node --> test["🧪 hardhat:test"]:::use
    node --> check["✅ check"]:::use
    stop["⏹️ npm run tron:node:stop"]:::stop -.-> node

    classDef run fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef node fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef use fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef stop fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
```

`npm run tron:node:start` runs `tronbox/tre` as the `tron-tre` container on `127.0.0.1:9090`, waits until it answers and mines one block past genesis. `hardhat:test`, `migrate:up` and `check` reuse it while it is up; without it, `hardhat:test` starts its own node through the plugin and removes it after the run. The node keeps no state across restarts, and the runner notices a reset node (its local book no longer matches the chain) and starts again from migration 001.

| Variable          | Default                         | Notes                                              |
| :---------------- | :------------------------------ | :------------------------------------------------- |
| `TRE_IMAGE`       | `tronbox/tre:dev`               | The local node image.                              |
| `TRE_URL`         | `http://127.0.0.1:9090/jsonrpc` | The node's JSON-RPC endpoint.                      |
| `TRE_PRIVATE_KEY` | the well-known TRE dev key      | Local node only. Never fund it on Nile or mainnet. |

## 📦 6. Package

`src/` is a TypeScript package for apps that talk to the contracts: typed ABIs, the address book, bigint reads and unsigned transaction builders. It holds no key and signs nothing, and runs in Node and the browser with TronWeb 6 as a peer dependency.

```mermaid
flowchart LR
    app["🌐 your app"]:::app --> reads["📖 reads (bigint)"]:::lib
    app --> builders["🛠️ builders (unsigned tx)"]:::lib
    reads --> tw["⚙️ TronWeb"]:::tw
    builders --> tw
    tw --> wallet["👛 wallet or multisig signs"]:::tw
    book["📒 deployments/*.json"]:::book --> reads
    book --> builders

    classDef app fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef lib fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef tw fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef book fill:#fef3c7,stroke:#d97706,color:#78350f
```

```ts
import { buildTransfer, readBalanceOf, readTotalSupply } from "my-contracts";

const balance = await readBalanceOf(tronWeb, "nile", account); // bigint base units
const supply = await readTotalSupply(tronWeb, "nile");
const unsigned = await buildTransfer(tronWeb, "nile", from, to, 1_500_000n);
// The wallet signs and broadcasts `unsigned`.
```

| Export                                                         | What it does                                                                  |
| :------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `exampleTokenAbi`, `deployments`                               | Generated by `npm run abi:generate`, typed `as const`. Never edited by hand.  |
| `addressOf(network, name)`, `addressBook(network)`             | Reads the address book. `addressOf` throws `NotDeployedError`, never guesses. |
| `callWords`, `callUint`, `decodeWords`                         | Constant calls whose uint256 words decode straight to `bigint`.               |
| `buildCall`, `addressParam`, `uintParam`                       | An unsigned `TriggerSmartContract` transaction with typed arguments.          |
| `readBalanceOf`, `readTotalSupply`, `buildTransfer`            | The ExampleToken reader and builder. Copy the file for each contract.         |
| `toCallValue`, `toUint256`, `baseUnitsPerToken`, `SUN_PER_TRX` | Unit helpers. `toCallValue` refuses amounts above `Number.MAX_SAFE_INTEGER`.  |

The `.sol` sources ship under `<package>/contracts/*` and the address book under `<package>/deployments/*.json`.

## ⚡ 7. Energy Sponsorship

`energy/sponsorship.json` is the one place that records how each deployed contract pays for energy on each network: the sponsor account, a daily energy budget, and per contract its address, which key signs its settings, `consumeUserResourcePercent` and `originEnergyLimit`. It ships in the package. Values start `null` or `"0"` until they are decided; amounts are decimal strings.

```json
{
  "nile": {
    "sponsorAccount": null,
    "dailyBudgetEnergy": "0",
    "contracts": {
      "ExampleToken": {
        "address": null,
        "signer": "sponsor",
        "consumeUserResourcePercent": 100,
        "originEnergyLimit": "0"
      }
    }
  }
}
```

## 🔒 8. Rules Every Project Keeps

```mermaid
flowchart LR
    R(("🔒 Contract rules")):::core
    R --> A["💰 Amounts are bigint in code,<br/>decimal strings in JSON"]:::money
    R --> K["🗝️ Nothing reaches Nile or mainnet<br/>from a single key"]:::key
    R --> H["📜 Applied migrations are history:<br/>change through a new file"]:::data
    R --> N["❓ Undecided params stay null:<br/>no guessed address or amount"]:::ops

    classDef core fill:#1e293b,stroke:#0f172a,color:#f8fafc
    classDef money fill:#fef9c3,stroke:#ca8a04,color:#713f12
    classDef key fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef data fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef ops fill:#dcfce7,stroke:#16a34a,color:#14532d
```

- A token amount is never a JavaScript `number`. Raw balances pass what a `number` holds exactly (2⁵³), so amounts are `bigint` in code and decimal strings in JSON.
- The package builds transactions unsigned. A wallet or the multisig signs them.
- Proposals carry the sha256 of each creation bytecode, so every signer can check it against their own build before signing.

## 🌱 9. Creating a Project From It

The init CLI (§1) does all of this. To do it by hand instead:

```mermaid
flowchart TD
    A["1️⃣ Use this template<br/>new repository, private"]:::step --> B["2️⃣ Clone it<br/>npm run setup"]:::step
    B --> C["3️⃣ Rename: package.json, CITATION.cff,<br/>NOTICE; private: true, drop bin and cli/"]:::step
    C --> D["4️⃣ Replace contracts/example/<br/>and migration 001"]:::step
    D --> E["5️⃣ Set migrations/params and<br/>energy/sponsorship.json"]:::step
    E --> F["✅ npm run check"]:::done

    classDef step fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef done fill:#dcfce7,stroke:#16a34a,color:#14532d
```

1. On GitHub, **Use this template** and create a private repository. `main` holds the latest release.
2. Clone it, then `npm run setup`.
3. Set `name`, `description`, `repository`, `bugs` and `homepage` in `package.json`, and the title in `.github/CITATION.cff` and `NOTICE`. Set `"private": true`, and remove `bin`, `blueprint` and the `cli/` folder.
4. Replace `contracts/example/` with your suite and rewrite `migrations/001-example-token.ts` before it runs anywhere but `tre`.
5. Set the accounts and amounts in `migrations/params/<network>.json` when they are decided.

To publish the package of a project, set `"private": false` and use npm trusted publishing (`npm run npm:trust`).

## 🧭 10. Scripts

Every command runs through `npm run` or a `./.devenv` script. The blueprint scripts are kept; these are the ones this template adds:

| Script                                              | What it does                                                                                                  |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `npm run hardhat:compile`                           | tron-solc 0.8.26, optimizer 200, Cancun, `viaIR`, plus typechain typings.                                     |
| `npm run hardhat:test`                              | Contract tests on a local TRON node (TRE) in Docker.                                                          |
| `npm run abi:generate`                              | Writes `src/abi/` from the artifacts and `deployments/*.json`.                                                |
| `npm run migrate:status -- <network>`               | Lists each migration as applied or pending on `tre`, `nile` or `mainnet`.                                     |
| `npm run migrate:up -- tre [--to NNN]`              | Runs the pending migrations on the local node, in order.                                                      |
| `npm run migrate:propose -- <nile\|mainnet>`        | Writes the pending migrations as unsigned proposals. Same bytes every run.                                    |
| `npm run migrate:record -- <network> NNN Name=T...` | Records an executed proposal and the addresses it deployed.                                                   |
| `npm run migrate:new -- <name>`                     | Writes the next numbered migration file.                                                                      |
| `npm run contracts:verify -- <nile\|mainnet>`       | Compiles, then writes the Tronscan bundle to `verification/<network>/<Contract>/`.                            |
| `npm run tron:node:start` / `tron:node:stop`        | Starts or removes the `tron-tre` node on port 9090.                                                           |
| `npm run check`                                     | The full gate, same as CI: compile, ABIs, typecheck, format, lint, layout, unit, build, contract tests, pack. |

```mermaid
mindmap
  root((⛓️ npm run))
    🛠️ Develop
      setup
      tron:node:start
      tron:node:stop
    🧱 Contracts
      hardhat:compile
      hardhat:test
      abi:generate
      contracts:verify
    🚚 Migrations
      migrate:new
      migrate:status
      migrate:up
      migrate:propose
      migrate:record
    🌿 Git Flow
      gf:feature:start
      gf:feature:publish
      gf:feature:finish
    🏷️ Release
      changeset:add
      changeset:version
      git:tag:version
```

`npm run check` runs these steps in order and stops at the first failure. Docker must be running for `hardhat:test`.

```mermaid
flowchart LR
    s1["🧱 hardhat:compile"]:::c --> s2["🧬 abi:generate"]:::c --> s3["🔎 tsc:typecheck"]:::s --> s4["🎨 prettier:check"]:::s --> s5["🧹 eslint:lint"]:::s
    s5 --> s6["📐 layout:check"]:::s --> s7["🧪 vitest:run"]:::t --> s8["🏗️ tsc:build"]:::t --> s9["⛓️ hardhat:test"]:::ok --> s10["📦 npm:pack:smoke"]:::ok

    classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef s fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef t fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
```

## 🧪 11. CI

`.github/workflows/ci.yml` runs on every pull request into `main` or `develop` and on every push to them. The GitHub runner has Docker, so the contract tests run on a real local TRON node there too.

```mermaid
flowchart LR
    EV["🔀 PR or push<br/>main · develop"]:::ev --> CO["⬇️ checkout"]:::s --> SU["🧰 setup<br/>Node from .nvmrc · npm clean-install"]:::s --> CH["✅ npm run check"]:::s --> PS["📦 npm run npm:pack:smoke"]:::s --> OK["🟢 ci / ci"]:::ok

    classDef ev fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef s fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
```

## 🚀 12. Release

On a `v*` tag, `.github/workflows/release.yml` runs `npm run check`, then `npm run npm:release`, then creates the GitHub Release with generated notes. The npm step runs only when `cli/main.js` exists, so this template publishes `@itsaorg/tron-contracts-blueprint` (the init CLI) and a project made from it skips that step.

```mermaid
sequenceDiagram
    autonumber
    actor Me as 🧑‍💻 maintainer
    participant GH as 🐙 GitHub
    participant WF as 🚀 release.yml
    participant NPM as 📦 npm

    Me->>GH: npm run git:tag:version -- --push (v0.3.0 on main)
    GH->>WF: push tag v0.3.0
    WF->>WF: npm clean-install · npm run check
    WF->>NPM: npm run npm:release (template only, cli/ present)
    WF->>GH: create GitHub Release v0.3.0 with generated notes
    Me->>WF: npm run gh:run:watch -- release.yml v0.3.0
```

| Dependency                 | Where it comes from                                                   |
| :------------------------- | :-------------------------------------------------------------------- |
| `v<version>` tag on `main` | `npm run git:tag:version -- --push`, from the `package.json` version  |
| The version bump           | `npm run changeset:version` on the release branch (Changesets)        |
| `npm run check` passing    | The same gate as CI                                                   |
| `id-token: write`          | npm trusted publishing for the template package (`npm run npm:trust`) |
| `contents: write`          | Granted in `release.yml`, for the GitHub Release                      |

## 🌿 13. Git Flow

Work starts from an issue, lands on `develop` through a feature pull request with a merge commit, and reaches `main` through a release branch. Only `main` and `develop` stay once work is merged. `main` always holds the latest release, which is what **Use this template** copies.

```mermaid
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    branch feature/1-example-token
    checkout feature/1-example-token
    commit id: "feat: example token"
    checkout develop
    merge feature/1-example-token id: "PR #2"
    branch release/0.1.0
    checkout release/0.1.0
    commit id: "changeset:version"
    checkout main
    merge release/0.1.0 id: "v0.1.0" tag: "v0.1.0"
    checkout develop
    merge main id: "back-merge"
```

```bash
npm run gf:feature:start -- <issue>-<slug>      # branch off develop
npm run changeset:add                           # skip only for docs and chores
npm run gf:feature:publish -- --body-file .git/pr-body.md
npm run gf:feature:finish -- --allow-unapproved --pr <n> --merge
npm run gf:release:start -- <x.y.z>             # then npm run changeset:version
npm run gf:release:publish                      # PR into main
npm run gf:release:finish -- --allow-unapproved # after the PR merges
npm run git:tag:version -- --push               # triggers release.yml
npm run gh:run:watch -- release.yml v<x.y.z>    # follow the release run
```

## 📁 14. Layout

```text
cli/                  # the init CLI, exported from ts-blueprint (do not edit)
contracts/            # Solidity, one folder per suite, shipped in the package
└── example/          # ExampleToken, the minimal TRC-20 every stage runs
migrations/           # NNN-kebab-name.ts, run in order; params/<network>.json
scripts/migrate/      # the migration runner (catalog, book, live and propose executors)
deployments/          # nile.json and mainnet.json: addresses and applied migrations; null means not deployed
proposals/            # unsigned multisig steps written by migrate:propose
energy/               # sponsorship.json: energy settings per network and contract
src/                  # the package: abi/ (generated), addresses, calls, example-token, units
hardhat.config.cjs    # tron-solc 0.8.26 profile and the local node
tests/hardhat/        # contract and migration tests on the local TRON node
tests/unit/           # package tests (vitest)
tests/consumer/       # the package entry and package.json shape
tests/devenv/         # blueprint .devenv helper tests
```

## 📄 15. License

Apache-2.0. See [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).

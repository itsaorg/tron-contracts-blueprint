<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# ⛓️ TRON Contracts Blueprint (`@itsaorg/tron-contracts-blueprint`)

[![CI](https://github.com/itsaorg/tron-contracts-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/itsaorg/tron-contracts-blueprint/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@itsaorg/tron-contracts-blueprint.svg)](https://www.npmjs.com/package/@itsaorg/tron-contracts-blueprint)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

Start a TRON smart contract project in Solidity with one command. It compiles with tron-solc through Hardhat 2 and `@openzeppelin/hardhat-tron`, tests on a local TRON node in Docker, deploys through numbered migrations that become unsigned multisig proposals on Nile and mainnet, and ships a typed TypeScript package with generated ABIs, a per-network address book, `bigint` reads and unsigned transaction builders. It also has the full [`@itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) toolchain: strict TypeScript, ESLint, Prettier, Vitest, Husky, Changesets, Git Flow scripts and CI.

A minimal TRC-20, `ExampleToken`, runs through every stage, so each script has something real to compile, deploy and test. Replace it with your own contracts.

---

## 📑 Table of Contents

- [⛓️ TRON Contracts Blueprint (`@itsaorg/tron-contracts-blueprint`)](#️-tron-contracts-blueprint-itsaorgtron-contracts-blueprint)
  - [📑 Table of Contents](#-table-of-contents)
  - [📋 1. Requirements](#-1-requirements)
  - [🚀 2. Quick Start](#-2-quick-start)
  - [🧱 3. Contracts](#-3-contracts)
  - [🚚 4. Migrations](#-4-migrations)
  - [🐳 5. Local TRON Node](#-5-local-tron-node)
  - [📦 6. Package](#-6-package)
  - [⚡ 7. Energy Sponsorship](#-7-energy-sponsorship)
  - [🔒 8. Good Practices Built In](#-8-good-practices-built-in)
  - [⌨️ 9. Everyday Commands](#️-9-everyday-commands)
  - [🚢 10. Releasing Your Project](#-10-releasing-your-project)
  - [🏗️ 11. Or Use It as a GitHub Template](#️-11-or-use-it-as-a-github-template)
  - [📁 12. Layout](#-12-layout)
  - [🙋 13. Help](#-13-help)
  - [🤝 14. Contributing](#-14-contributing)
  - [📄 15. License](#-15-license)

---

## 📋 1. Requirements

- Node.js 26 and npm
- Git
- Docker, for the local TRON node and the contract tests
- Git Flow AVH, if you want the branch scripts (`npm run gf:*`)

On Windows, use Git Bash.

## 🚀 2. Quick Start

```bash
npx @itsaorg/tron-contracts-blueprint init my-contracts
```

The CLI asks for the name, description, author and GitHub repository, then downloads this blueprint at the tag that matches the CLI's version. It copies the files, sets the identity in `package.json`, `NOTICE` and `CITATION.cff`, starts a git repository with `main` and `develop`, and runs `npm run setup`. A project made from it is private: its `package.json` gets `"private": true` and has no `cli/` folder.

Running it again in the same folder is safe. Files that already match are left alone, files you changed are kept, and `--force` overwrites them.

```mermaid
flowchart LR
    A["🧑 npx @itsaorg/tron-contracts-blueprint init my-contracts"]:::step --> B["❓ name · description · author · repo"]:::step
    B --> C["⬇️ git clone --depth 1 v&lt;version&gt;"]:::step --> D["📄 copy files · set identity"]:::step
    D --> E["🌿 git init · main → develop"]:::step --> F["🧰 npm run setup"]:::step --> G["✅ npm run check"]:::done

    classDef step fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef done fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| Option                          | What it does                                        |
| :------------------------------ | :-------------------------------------------------- |
| `-y`, `--yes`                   | Takes every default and asks nothing.               |
| `--name`, `--description`       | Sets the package name and description.              |
| `--author`, `--repo <o/r>`      | Sets the author and the GitHub repository.          |
| `--force`                       | Replaces files that differ from the blueprint.      |
| `--dry-run`                     | Shows what it would do and writes nothing.          |
| `--no-git`, `--no-install`      | Skips `git init` or `npm run setup`.                |
| `--ref <tag>`, `--source <dir>` | Uses another tag, or a local copy of the blueprint. |

After the CLI finishes:

```bash
npm run tron:node:start         # local TRON node on 127.0.0.1:9090
npm run migrate:up -- tre       # deploy ExampleToken on it
npm run check                   # the full gate, same as CI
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

## 🔒 8. Good Practices Built In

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

## ⌨️ 9. Everyday Commands

Every tool runs through `npm run`. These are the commands you use most; your project's `.github/CONTRIBUTING.md` lists the rest and the branch and release flow.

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

## 🚢 10. Releasing Your Project

A `v*` tag on `main` runs `.github/workflows/release.yml`: it runs `npm run check` and creates the GitHub Release. A project starts private; to publish its package to npm, set `"private": false` and link npm trusted publishing once with `npm run npm:trust`.

```bash
npm run gf:release:start -- 1.0.0
npm run changeset:version
npm run gf:release:publish
npm run gf:release:finish
npm run git:tag:version -- --push
```

Deploying contracts is separate from a release: `npm run migrate:propose` writes the proposals, and your multisig signs and executes them.

## 🏗️ 11. Or Use It as a GitHub Template

The init CLI does all of this for you. To do it by hand from **Use this template** instead:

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

1. Open [itsaorg/tron-contracts-blueprint](https://github.com/itsaorg/tron-contracts-blueprint), click **Use this template**, tick **Include all branches**, and create a private repository.
2. Clone it, then `npm run setup`.
3. Set `name`, `description`, `repository`, `bugs` and `homepage` in `package.json`, and the title in `.github/CITATION.cff` and `NOTICE`. Set `"private": true`, and remove `bin`, `blueprint` and the `cli/` folder.
4. Replace `contracts/example/` with your suite and rewrite `migrations/001-example-token.ts` before it runs anywhere but `tre`.
5. Set the accounts and amounts in `migrations/params/<network>.json` when they are decided.

To publish the package of a project, set `"private": false` and use npm trusted publishing (`npm run npm:trust`).

## 📁 12. Layout

```text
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
```

## 🙋 13. Help

- [How-to guides](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Security policy](.github/SECURITY.md)

## 🤝 14. Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md).

## 📄 15. License

[Apache-2.0](LICENSE). See also [`NOTICE`](NOTICE) and the [Code of Conduct](.github/CODE_OF_CONDUCT.md).

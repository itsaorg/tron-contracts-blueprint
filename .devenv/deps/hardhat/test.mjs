#!/usr/bin/env node

/** ==============================================================
 * 🧪 Hardhat test
 * ---------------------------------------------------------------
 * Runs tests/hardhat/*.test.ts (hardhat.config.cjs, tron-solc
 * 0.8.26) against a local TRON node (TRE). Files passed as
 * arguments run on their own. The plugin starts tronbox/tre in
 * Docker before the run and removes it after, so Docker must be
 * running; a node started with `npm run tron:node:start` is
 * reused. TypeScript test files load through tsx because
 * Hardhat 2 has no ESM TypeScript loader of its own.
 *
 * HOW TO RUN:
 *   npm run hardhat:test
 *   npm run hardhat:test -- tests/hardhat/ExampleToken.test.ts
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `hardhat:test`.
 *
 * @module hardhat-test
 */

import fs from "node:fs";
import path from "node:path";
import { forwardedArgs, repoRoot, runTool } from "../../lib/tool-lib.mjs";

const picked = forwardedArgs();
const files =
  picked.length > 0
    ? picked
    : fs
        .readdirSync(path.join(repoRoot, "tests", "hardhat"))
        .filter((name) => name.endsWith(".test.ts"))
        .sort()
        .map((name) => path.join("tests", "hardhat", name));

process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ""} --import tsx`.trim();
process.env.NO_PROXY = [process.env.NO_PROXY, "127.0.0.1", "localhost"].filter(Boolean).join(",");

process.exitCode =
  files.length === 0
    ? 0
    : runTool({
        label: "hardhat:test (tron-solc 0.8.26)",
        bin: "hardhat",
        args: ["--config", "hardhat.config.cjs", "test", ...files],
      });

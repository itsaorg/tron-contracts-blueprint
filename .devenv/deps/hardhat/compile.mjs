#!/usr/bin/env node

/** ==============================================================
 * ⛓️ Hardhat compile
 * ---------------------------------------------------------------
 * Compiles contracts/ through @openzeppelin/hardhat-tron with
 * tron-solc 0.8.26, optimizer 200, Cancun and viaIR
 * (hardhat.config.cjs) into artifacts/ and types/typechain/.
 * Extra arguments such as --force go to Hardhat.
 *
 * HOW TO RUN:
 *   npm run hardhat:compile
 *   npm run hardhat:compile -- --force
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `hardhat:compile`.
 *
 * @module hardhat-compile
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";

process.exitCode = runTool({
  label: "hardhat:compile (tron-solc 0.8.26)",
  bin: "hardhat",
  args: ["--config", "hardhat.config.cjs", "compile"].concat(forwardedArgs()),
});

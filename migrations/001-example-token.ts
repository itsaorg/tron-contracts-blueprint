/** ==============================================================
 * 🪙 001 — ExampleToken
 * ---------------------------------------------------------------
 * Deploys ExampleToken(holder, initialSupply) with the holder
 * account and the supply from migrations/params/<network>.json.
 *
 * Applied migrations are history: never edit this file after it
 * ran on nile or mainnet. Add a new numbered migration instead.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { defineMigration } from "../scripts/migrate/define.js";

export default defineMigration({
  description: "Deploy ExampleToken(holder, initialSupply).",
  async run(ctx) {
    await ctx.deploy("ExampleToken", [await ctx.account("holder"), ctx.amount("initialSupply")]);
  },
});

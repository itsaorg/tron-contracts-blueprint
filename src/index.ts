/** ==============================================================
 * 📦 @itsaorg/tron-contracts-blueprint
 * ---------------------------------------------------------------
 * Typed ABIs, the per-network address book, bigint reads and
 * unsigned transaction builders for the contracts in contracts/.
 * Holds no key and signs nothing. Runs in Node and the browser
 * with TronWeb 6 as a peer dependency.
 *
 * HOW TO RUN:
 *   import { readBalanceOf, buildTransfer } from "@itsaorg/tron-contracts-blueprint";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Public entry of the TRON contracts package.
 *
 * @packageDocumentation
 */
export * from "./abi/index.js";
export { addressBook, addressOf } from "./addresses.js";
export { ContractCallError, NotDeployedError } from "./base/index.js";
export { addressParam, buildCall, callUint, callWords, decodeWords, uintParam } from "./calls.js";
export {
  EXAMPLE_TOKEN_DECIMALS,
  buildTransfer,
  readBalanceOf,
  readTotalSupply,
} from "./example-token.js";
export type * from "./types/index.js";
export { BPS, SUN_PER_TRX, baseUnitsPerToken, toCallValue, toUint256 } from "./units.js";

/** ==============================================================
 * 🪙 ExampleToken
 * ---------------------------------------------------------------
 * Typed reads and an unsigned transfer for the ExampleToken in
 * contracts/example/, at its address-book address. Copy this file
 * for each contract you ship. Amounts are base units, as bigint.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { addressOf } from "./addresses.js";
import { addressParam, buildCall, callUint, uintParam } from "./calls.js";
import type { Network } from "./types/network.js";
import type { TronWebLike } from "./types/tron-web-like.js";

/** ExampleToken has 6 decimals. */
export const EXAMPLE_TOKEN_DECIMALS = 6;

/** ExampleToken balance of one account, in base units. */
export const readBalanceOf = async (
  tronWeb: TronWebLike,
  network: Network,
  account: string,
): Promise<bigint> =>
  await callUint(tronWeb, addressOf(network, "ExampleToken"), "balanceOf(address)", [
    addressParam(account),
  ]);

/** ExampleToken total supply, in base units. */
export const readTotalSupply = async (tronWeb: TronWebLike, network: Network): Promise<bigint> =>
  await callUint(tronWeb, addressOf(network, "ExampleToken"), "totalSupply()");

/** Unsigned ExampleToken.transfer(to, amount) from `from`. */
export const buildTransfer = async (
  tronWeb: TronWebLike,
  network: Network,
  from: string,
  to: string,
  amount: bigint,
): Promise<unknown> =>
  await buildCall(tronWeb, addressOf(network, "ExampleToken"), "transfer(address,uint256)", from, [
    addressParam(to),
    uintParam(amount),
  ]);

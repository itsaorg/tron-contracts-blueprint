// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
pragma solidity ^0.8.26;

import {TRC20} from "@openzeppelin/tron-contracts/token/TRC20/TRC20.sol";

/// @title ExampleToken
/// @notice A minimal TRC-20 with 6 decimals and a fixed supply minted once to `holder` at deploy.
/// It is the example every stage of the blueprint runs: compile, ABI generation, migrations,
/// the Hardhat tests on the local TRON node and the typed reader in src/. Replace it with your
/// own suite under contracts/<suite>/.
contract ExampleToken is TRC20 {
  /// @notice The holder is the zero address.
  error ZeroHolder();

  /// @param holder Receives the whole initial supply.
  /// @param initialSupply Supply in base units (6 decimals).
  constructor(address holder, uint256 initialSupply) TRC20("Example Token", "EXT") {
    if (holder == address(0)) revert ZeroHolder();
    _mint(holder, initialSupply);
  }

  /// @inheritdoc TRC20
  function decimals() public pure override returns (uint8) {
    return 6;
  }
}

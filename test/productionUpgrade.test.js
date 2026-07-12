import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("Production-grade token upgrade", function () {
  it("rejects minting beyond the configured max supply", async function () {
    const [owner] = await ethers.getSigners();

    const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
    const selenium = await SeleniumCoin.deploy(owner.address);

    await expect(selenium.mint(owner.address, 10_000_000_000_000_000_000_000n)).to.be.revertedWithCustomError;
  });
});

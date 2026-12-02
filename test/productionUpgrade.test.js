import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("Production-grade token upgrade", function () {
  it("rejects minting beyond the configured max supply", async function () {
    const [owner] = await ethers.getSigners();

    const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
    const selenium = await SeleniumCoin.deploy(owner.address);

    await expect(selenium.mint(owner.address, 1_000_000_000_000_000_000_000_000_000n)).to.be.revertedWith("Max supply exceeded");
  });

  it("allows a buyer to purchase a product using both token types together", async function () {
    const [owner, buyer] = await ethers.getSigners();

    const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
    const ElectrumCoin = await ethers.getContractFactory("ElectrumCoin");
    const PaymentProcessor = await ethers.getContractFactory("PaymentProcessor");

    const selenium = await SeleniumCoin.deploy(owner.address);
    const electrum = await ElectrumCoin.deploy(owner.address);
    const processor = await PaymentProcessor.deploy(
      await selenium.getAddress(),
      await electrum.getAddress(),
      owner.address,
    );

    const selAmount = 100n * 10n ** 18n;
    const elcAmount = 80n * 10n ** 18n;

    await selenium.mint(buyer.address, selAmount + 100n * 10n ** 18n);
    await electrum.mint(buyer.address, elcAmount + 100n * 10n ** 18n);

    await selenium.connect(buyer).approve(await processor.getAddress(), selAmount);
    await electrum.connect(buyer).approve(await processor.getAddress(), elcAmount);

    await processor.createProduct("Demo Product", selAmount, elcAmount, 10n);

    await processor.connect(buyer).buyProduct(1n, selAmount, elcAmount);

    const product = await processor.products(1n);
    expect(product.stock).to.equal(9n);
  });

  it("prevents minting by anyone except the owner", async function () {
    const [owner, buyer] = await ethers.getSigners();
    const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
    const selenium = await SeleniumCoin.deploy(owner.address);

    await expect(
      selenium.connect(buyer).mint(buyer.address, 1n * 10n ** 18n)
    ).to.be.revertedWithCustomError(selenium, "OwnableUnauthorizedAccount");
  });

  it("pauses and resumes token transfers", async function () {
    const [owner, buyer] = await ethers.getSigners();
    const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
    const selenium = await SeleniumCoin.deploy(owner.address);

    await selenium.mint(owner.address, 100n * 10n ** 18n);
    await selenium.pause();

    await expect(
      selenium.transfer(buyer.address, 10n * 10n ** 18n)
    ).to.be.revertedWithCustomError(selenium, "EnforcedPause");

    await selenium.unpause();
    await selenium.transfer(buyer.address, 10n * 10n ** 18n);
    expect(await selenium.balanceOf(buyer.address)).to.equal(10n * 10n ** 18n);
  });
});

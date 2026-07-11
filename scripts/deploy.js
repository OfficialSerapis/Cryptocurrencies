import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying from:", deployer.address);

  const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
  const selenium = await SeleniumCoin.deploy(deployer.address);
  await selenium.waitForDeployment();
  console.log("SeleniumCoin deployed to:", await selenium.getAddress());

  const ElectrumCoin = await ethers.getContractFactory("ElectrumCoin");
  const electrum = await ElectrumCoin.deploy(deployer.address);
  await electrum.waitForDeployment();
  console.log("ElectrumCoin deployed to:", await electrum.getAddress());

  const PaymentProcessor = await ethers.getContractFactory("PaymentProcessor");
  const paymentProcessor = await PaymentProcessor.deploy(
    await selenium.getAddress(),
    await electrum.getAddress(),
    deployer.address
  );
  await paymentProcessor.waitForDeployment();
  console.log("PaymentProcessor deployed to:", await paymentProcessor.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

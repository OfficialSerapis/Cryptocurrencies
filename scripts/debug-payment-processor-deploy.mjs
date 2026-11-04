import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("DEPLOYER", deployer.address);

  const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
  const selenium = await SeleniumCoin.deploy(deployer.address);
  await selenium.waitForDeployment();
  const seleniumAddress = await selenium.getAddress();

  const ElectrumCoin = await ethers.getContractFactory("ElectrumCoin");
  const electrum = await ElectrumCoin.deploy(deployer.address);
  await electrum.waitForDeployment();
  const electrumAddress = await electrum.getAddress();

  const PaymentProcessor = await ethers.getContractFactory("PaymentProcessor");
  console.log("Deploying PaymentProcessor with", seleniumAddress, electrumAddress);
  const paymentProcessor = await PaymentProcessor.deploy(
    seleniumAddress,
    electrumAddress,
    deployer.address
  );
  await paymentProcessor.waitForDeployment();
  console.log("PaymentProcessor deployed to:", await paymentProcessor.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

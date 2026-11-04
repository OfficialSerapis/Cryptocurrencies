import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("DEPLOYER", deployer.address);

  const ElectrumCoin = await ethers.getContractFactory("ElectrumCoin");
  console.log("Deploying ElectrumCoin...");
  const electrum = await ElectrumCoin.deploy(deployer.address);
  await electrum.waitForDeployment();
  console.log("ElectrumCoin deployed to:", await electrum.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

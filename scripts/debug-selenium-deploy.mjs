import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("DEPLOYER", deployer.address);

  const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
  console.log("Deploying SeleniumCoin...");
  const selenium = await SeleniumCoin.deploy(deployer.address);
  await selenium.waitForDeployment();
  console.log("SeleniumCoin deployed to:", await selenium.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

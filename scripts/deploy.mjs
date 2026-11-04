import "dotenv/config";
import { network } from "hardhat";

const { ethers } = await network.create();
const gasOverrides = {
  maxFeePerGas: ethers.parseUnits("30", "gwei"),
  maxPriorityFeePerGas: ethers.parseUnits("2", "gwei"),
};

async function getNextNonce(signer) {
  return await signer.provider.getTransactionCount(signer.address, "pending");
}

async function main() {
  const [deployer] = await ethers.getSigners();
  const ownerAddress = (process.env.OWNER_ADDRESS || "").trim() || deployer.address;

  console.log("Deploying from:", deployer.address);
  console.log("Derived from PRIVATE_KEY:", deployer.address);
  console.log("Owner wallet configured for transfer:", ownerAddress);
  console.log("Owner matches deployer:", ownerAddress.toLowerCase() === deployer.address.toLowerCase());

  const SeleniumCoin = await ethers.getContractFactory("SeleniumCoin");
  const selenium = await SeleniumCoin.deploy(deployer.address, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await selenium.waitForDeployment();
  const seleniumAddress = await selenium.getAddress();
  console.log("SeleniumCoin deployed to:", seleniumAddress);

  const ElectrumCoin = await ethers.getContractFactory("ElectrumCoin");
  const electrum = await ElectrumCoin.deploy(deployer.address, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await electrum.waitForDeployment();
  const electrumAddress = await electrum.getAddress();
  console.log("ElectrumCoin deployed to:", electrumAddress);

  const PaymentProcessor = await ethers.getContractFactory("PaymentProcessor");
  const paymentProcessor = await PaymentProcessor.deploy(
    seleniumAddress,
    electrumAddress,
    deployer.address,
    {
      ...gasOverrides,
      nonce: await getNextNonce(deployer),
    }
  );
  await paymentProcessor.waitForDeployment();
  const processorAddress = await paymentProcessor.getAddress();
  console.log("PaymentProcessor deployed to:", processorAddress);

  const initialSupply = 10_000n * 10n ** 18n;
  const mintS = await selenium.mint(deployer.address, initialSupply, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await mintS.wait();
  const mintE = await electrum.mint(deployer.address, initialSupply, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await mintE.wait();
  console.log("Initial token supply minted to deployer.");

  const approveS = await selenium.approve(processorAddress, initialSupply, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await approveS.wait();
  const approveE = await electrum.approve(processorAddress, initialSupply, {
    ...gasOverrides,
    nonce: await getNextNonce(deployer),
  });
  await approveE.wait();
  console.log("Processor approval granted for both token contracts.");

  const createTx = await paymentProcessor.createProduct(
    "Demo Product",
    100n * 10n ** 18n,
    80n * 10n ** 18n,
    10n,
    {
      ...gasOverrides,
      nonce: await getNextNonce(deployer),
    }
  );
  await createTx.wait();
  const productId = await paymentProcessor.nextProductId();
  console.log("Demo product created with productId:", productId.toString());

  if (ownerAddress.toLowerCase() !== deployer.address.toLowerCase()) {
    console.log("Transferring contract ownership to:", ownerAddress);
    await (await selenium.transferOwnership(ownerAddress, {
      ...gasOverrides,
      nonce: await getNextNonce(deployer),
    })).wait();
    await (await electrum.transferOwnership(ownerAddress, {
      ...gasOverrides,
      nonce: await getNextNonce(deployer),
    })).wait();
    await (await paymentProcessor.transferOwnership(ownerAddress, {
      ...gasOverrides,
      nonce: await getNextNonce(deployer),
    })).wait();
    console.log("Ownership transferred to the configured personal wallet.");
  } else {
    console.log("Owner wallet matches deployer wallet; ownership transfer skipped.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

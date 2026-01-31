import { ethers } from "hardhat";

async function main() {
  console.log("Deploying AITraderLog contract...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "AVAX");

  const AITraderLog = await ethers.getContractFactory("AITraderLog");
  const contract = await AITraderLog.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("AITraderLog deployed to:", address);

  console.log("\n--- Configuration ---");
  console.log("Add this to your .env file:");
  console.log(`CONTRACT_ADDRESS=${address}`);
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`);

  console.log("\n--- Verification ---");
  console.log("To verify on Snowtrace, run:");
  console.log(`npx hardhat verify --network avalanche ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

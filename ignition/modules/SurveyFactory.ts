import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { ethers } from "ethers";

export default buildModule("SurveyFactoryModule", (m) => {
  // Kairos testnet: lowered minimums (min pool 1 KAIA, min reward 0.1 KAIA) because testnet KAIA is limited
  const surveyFactory = m.contract("SurveyFactory", [
    ethers.parseEther("1"),
    ethers.parseEther("0.1"),
  ]);
  return { surveyFactory };
});

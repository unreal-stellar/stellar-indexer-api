import { getOperationDistribution } from "@/lib/api";
import { OperationDistributionClient } from "./operation-distribution-client";

export async function OperationDistributionChart() {
  const data = await getOperationDistribution();
  return <OperationDistributionClient data={data} />;
}

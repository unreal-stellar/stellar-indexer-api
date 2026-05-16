import { getTransactionVolume } from "@/lib/api";
import { TransactionVolumeChartClient } from "./transaction-volume-client";

export async function TransactionVolumeChart() {
  const data = await getTransactionVolume("daily", 14);
  return <TransactionVolumeChartClient data={data} />;
}

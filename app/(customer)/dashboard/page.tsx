import { getCustomer } from "./customer";
import { getDashboardRecords } from "./records";
import Overview from "./Overview";

export default async function Dashboard() {
  const [user, records] = await Promise.all([
    getCustomer(),
    getDashboardRecords(),
  ]);
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";
  return <Overview firstName={firstName} records={records} />;
}

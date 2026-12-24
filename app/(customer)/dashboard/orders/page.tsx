import { getDashboardOrders } from "../records";
import OrderList from "./OrderList";

export default async function OrdersPage() {
  return <OrderList {...await getDashboardOrders()} />;
}

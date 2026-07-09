import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listOrdersByUser } from "@/lib/orders/queries";
import { OrdersList } from "@/components/account/orders-list";

export const metadata: Metadata = {
  title: "Your Orders",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/account/login");

  const orders = await listOrdersByUser(session.user.id);

  return <OrdersList orders={orders} />;
}

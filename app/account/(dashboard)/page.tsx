import type { Metadata } from "next";
import { auth } from "@/auth";
import { DashboardTiles } from "@/components/account/dashboard-tiles";

export const metadata: Metadata = {
  title: "Account",
};

export default async function AccountDashboardPage() {
  const session = await auth();
  const name = session?.user?.name ?? session?.user?.email ?? "";
  return <DashboardTiles name={name} />;
}

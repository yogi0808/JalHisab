import { CustomerDetailScreen } from "@/screens/customer";
import { useLocalSearchParams } from "expo-router";
import React from "react";

export default function CustomerDetailRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const customerId = rawId ? parseInt(rawId, 10) : undefined;

  return <CustomerDetailScreen customerId={customerId} />;
}

import { CustomerFormScreen } from "@/screens/customer";
import { useLocalSearchParams } from "expo-router";

export default function EditCustomerRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const customerId = rawId ? parseInt(rawId, 10) : undefined;

  return <CustomerFormScreen mode="edit" customerId={customerId} />;
}

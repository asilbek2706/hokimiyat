import { useQuery } from "@tanstack/react-query";
import { systemService } from "@/services/system/system.service";

export function useSystemHealth(enabled = true) {
  return useQuery({
    queryKey: ["system", "health"],
    queryFn: ({ signal }) =>
      systemService.healthRetrieve(signal),
    enabled,
    staleTime: 60000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

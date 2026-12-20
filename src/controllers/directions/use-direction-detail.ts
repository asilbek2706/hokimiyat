import { useQuery } from "@tanstack/react-query";
import { directionsService } from "@/services/directions/directions.service";

export function useDirectionDetail(id?: string) {
  return useQuery({
    queryKey: ["directions", "detail", id],
    enabled: Boolean(id),
    queryFn: ({ signal }) =>
      directionsService.directionsRetrieve(id!, signal),
    staleTime: 30_000,
  });
}

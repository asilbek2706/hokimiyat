import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { mahallasService } from "@/services/mahallas/mahallas.service";

type Filters = NonNullable<
  Parameters<typeof mahallasService.mahallasList>[0]
>;

export function useMahallas(filters: Filters = {}) {
  return useQuery({
    queryKey: ["mahallas", "list", filters],
    queryFn: ({ signal }) =>
      mahallasService.mahallasList(filters, signal),
    staleTime: 30000,
  });
}

export function useMahallaDetail(id?: string) {
  return useQuery({
    queryKey: ["mahallas", "detail", id],
    queryFn: ({ signal }) =>
      mahallasService.mahallasRetrieve(id!, signal),
    enabled: Boolean(id),
    staleTime: 30000,
  });
}

export function useMahallaMutations() {
  const client = useQueryClient();

  const invalidate = async () => {
    await Promise.all(
      ["mahallas", "dashboard", "audit", "tasks", "users", "groups"].map(
        (key) => client.invalidateQueries({ queryKey: [key] })
      )
    );
  };

  const create = useMutation({
    mutationFn: (
      body: Parameters<typeof mahallasService.mahallasCreate>[0]
    ) => mahallasService.mahallasCreate(body),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: {
      id: string;
      body: Parameters<typeof mahallasService.mahallasUpdate>[1];
    }) => mahallasService.mahallasUpdate(id, body),
    onSuccess: invalidate,
  });

  const patch = useMutation({
    mutationFn: ({ id, body }: {
      id: string;
      body: Parameters<typeof mahallasService.mahallasPartialUpdate>[1];
    }) => mahallasService.mahallasPartialUpdate(id, body),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      mahallasService.mahallasDestroy(id),
    onSuccess: invalidate,
  });

  return { create, update, patch, remove };
}

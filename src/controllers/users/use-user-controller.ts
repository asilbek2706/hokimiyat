import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { usersService } from "@/services/users/users.service";
import type { ApiSchema } from "@/shared/api/types";

export type UserRecord = ApiSchema<"User">;
export type CreateUserPayload = ApiSchema<"UserCreateRequest">;
export type UpdateUserPayload = ApiSchema<"PatchedUserRequest">;

export function useUserDetailController(id?: string) {
  return useQuery({
    queryKey: ["users", "detail", id],
    enabled: Boolean(id),
    queryFn: ({ signal }) =>
      usersService.usersRetrieve(id!, signal),
    staleTime: 0,
  });
}

export function useUserMutations() {
  const queryClient = useQueryClient();

  async function invalidateUsers() {
    await Promise.all(
      [
        "users",
        "directions",
        "mahallas",
        "task-form",
        "dashboard",
        "audit",
      ].map((key) =>
        queryClient.invalidateQueries({
          queryKey: [key],
        }),
      ),
    );
  }

  const createUser = useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      usersService.usersCreate(payload),
    onSuccess: invalidateUsers,
  });

  const updateUser = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserPayload;
    }) => usersService.usersPartialUpdate(id, payload),
    onSuccess: invalidateUsers,
  });

  const replaceUser = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof usersService.usersUpdate>[1];
    }) => usersService.usersUpdate(id, payload),

    onSuccess: invalidateUsers,
  });

  const deactivateUser = useMutation({
    mutationFn: (id: string) =>
      usersService.usersDestroy(id),
    onSuccess: invalidateUsers,
  });

  const setPassword = useMutation({
    mutationFn: ({
      id,
      password,
    }: {
      id: string;
      password: string;
    }) =>
      usersService.usersSetPasswordCreate(id, {
        password,
      }),
    gcTime: 0,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["audit"],
      }),
  });

  const importUsers = useMutation({
    mutationFn: (
      payload: Parameters<
        typeof usersService.usersImportCreate
      >[0],
    ) => usersService.usersImportCreate(payload),
    onSuccess: invalidateUsers,
  });

  return {
    createUser,
    updateUser,
    replaceUser,
    deactivateUser,
    setPassword,
    importUsers,
  };
}

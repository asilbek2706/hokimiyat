import { demoEnabled } from "@/stores/auth/session.store";
import { useQuery } from "@tanstack/react-query";

import { directionsService } from "@/services/directions/directions.service";
import { mahallasService } from "@/services/mahallas/mahallas.service";

interface PaginatedResponse<T> {
  results: T[];
  next?: string | null;
}

async function collectPages<T>(
  fetchPage: (
    page: number,
  ) => Promise<PaginatedResponse<T>>,
  signal: AbortSignal,
): Promise<T[]> {
  const records: T[] = [];

  let page = 1;

  while (true) {
    signal.throwIfAborted();

    const response = await fetchPage(page);

    records.push(...response.results);

    if (!response.next) break;

    if (response.results.length === 0) {
      throw new Error("Pagination javobi noto'g'ri.");
    }

    page += 1;
  }

  return records;
}

export function useDirectionsOptions(enabled = true) {
  return useQuery({
    queryKey: ["directions", demoEnabled ? "demo" : "api", "options"],
    enabled,
    queryFn: async ({ signal }) => {
      if (demoEnabled) {
        const { getDemoRecords } = await import(
          "@/mocks/organization/organization.mock"
        );

        return getDemoRecords("directions");
      }

      return collectPages(
        (page) =>
          directionsService.directionsList(
            {
              page,
              page_size: 100,
              ordering: "name",
            },
            signal,
          ),
        signal,
      );
    },
    staleTime: 300_000,
  });
}

export function useMahallasOptions(enabled = true) {
  return useQuery({
    queryKey: ["mahallas", demoEnabled ? "demo" : "api", "options"],
    enabled,
    queryFn: async ({ signal }) => {
      if (demoEnabled) {
        const { getDemoRecords } = await import(
          "@/mocks/organization/organization.mock"
        );

        return getDemoRecords("mahallas");
      }

      return collectPages(
        (page) =>
          mahallasService.mahallasList(
            {
              page,
              page_size: 100,
              ordering: "name",
            },
            signal,
          ),
        signal,
      );
    },
    staleTime: 300_000,
  });
}

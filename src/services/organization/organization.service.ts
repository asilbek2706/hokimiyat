import { directionsService } from "@/services/directions/directions.service";
import { mahallasService } from "@/services/mahallas/mahallas.service";
import { groupsService } from "@/services/groups/groups.service";
import { usersService } from "@/services/users/users.service";

import { demoEnabled } from "@/stores/auth/session.store";

import type {
  OrganizationModule,
  OrganizationForm,
  OrganizationFilters,
  OrganizationResult,
  OrganizationOption,
  OrganizationRecord,
} from "@/features/organization/types/organization.types";

export const organizationService = {
  async retrieve(
    module: OrganizationModule,
    id: string,
    signal?: AbortSignal,
  ): Promise<OrganizationRecord> {
    switch (module) {
      case "directions":
        return directionsService.directionsRetrieve(id, signal);
      case "mahallas":
        return mahallasService.mahallasRetrieve(id, signal);
      case "groups":
        return groupsService.groupsRetrieve(id, signal);
    }
  },

  async remove(module: OrganizationModule, id: string) {
    switch (module) {
      case "directions":
        return directionsService.directionsDestroy(id);
      case "mahallas":
        return mahallasService.mahallasDestroy(id);
      case "groups":
        return groupsService.groupsDestroy(id);
    }
  },

  async update(
    module: OrganizationModule,
    id: string,
    form: OrganizationForm,
  ): Promise<OrganizationRecord> {
    switch (module) {
      case "directions":
        return directionsService.directionsUpdate(id, {
          name: form.name.trim(),
          code: form.code.trim(),
          deputy: form.deputy || null,
        });

      case "mahallas":
        return mahallasService.mahallasUpdate(id, {
          name: form.name.trim(),
          active: form.active,
          manager: form.manager || null,
        });

      case "groups":
        return groupsService.groupsUpdate(id, {
          name: form.name.trim(),
          telegram_id: form.telegram_id.trim(),
          direction: form.direction || null,
          mahalla: form.mahalla || null,
          status: form.status,
        });
    }
  },

  async patch(
    module: OrganizationModule,
    id: string,
    active: boolean,
  ) {
    if (module === "mahallas") {
      return mahallasService.mahallasPartialUpdate(id, { active });
    }

    if (module === "groups") {
      return groupsService.groupsPartialUpdate(id, {
        status: active ? "ACTIVE" : "DISABLED",
      });
    }

    throw new Error("Ushbu modul uchun holat almashtirish mavjud emas.");
  },

  async list(
    module: OrganizationModule,
    filters: OrganizationFilters,
    signal?: AbortSignal,
  ): Promise<OrganizationResult> {
    const pageSize = 15;

    if (demoEnabled) {
      const { getDemoRecords } = await import(
        "@/mocks/organization/organization.mock"
      );

      const search = filters.search.trim().toLowerCase();

      const rows = getDemoRecords(module).filter((item) =>
        [
          item.name,
          item.code,
          item.telegram_id,
          item.manager_name,
          item.deputy_name,
        ].some((value) =>
          value?.toLowerCase().includes(search),
        ),
      );

      const start = (filters.page - 1) * pageSize;

      return {
        count: rows.length,
        hasNext: start + pageSize < rows.length,
        hasPrevious: filters.page > 1,
        results: rows.slice(start, start + pageSize),
      };
    }

    const params = {
      page: filters.page,
      page_size: pageSize,
      search: filters.search.trim() || undefined,
    };

    const response =
      module === "directions"
        ? await directionsService.directionsList(params, signal)
        : module === "mahallas"
          ? await mahallasService.mahallasList(params, signal)
          : await groupsService.groupsList(params, signal);

    return {
      count: response.count,
      hasNext: Boolean(response.next),
      hasPrevious: Boolean(response.previous),
      results: response.results,
    };
  },

  async save(
    module: OrganizationModule,
    form: OrganizationForm,
    id?: string,
  ): Promise<OrganizationRecord> {
    if (demoEnabled) {
      const { saveDemoRecord } = await import(
        "@/mocks/organization/organization.mock"
      );

      return saveDemoRecord(module, form, id);
    }

    if (module === "directions") {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim(),
        deputy: form.deputy || null,
      };

      return id
        ? directionsService.directionsPartialUpdate(id, payload)
        : directionsService.directionsCreate(payload);
    }

    if (module === "mahallas") {
      const payload = {
        name: form.name.trim(),
        active: form.active,
        manager: form.manager || null,
      };

      return id
        ? mahallasService.mahallasPartialUpdate(id, payload)
        : mahallasService.mahallasCreate(payload);
    }

    const payload = {
      name: form.name.trim(),
      telegram_id: form.telegram_id.trim(),
      direction: form.direction || null,
      mahalla: form.mahalla || null,
      status: form.status,
    };

    return id
      ? groupsService.groupsPartialUpdate(id, payload)
      : groupsService.groupsCreate(payload);
  },

  async staff(
    deputiesOnly: boolean,
    search: string,
    signal?: AbortSignal,
  ): Promise<OrganizationOption[]> {
    if (demoEnabled) {
      const { demoStaff } = await import(
        "@/mocks/organization/organization.mock"
      );

      return demoStaff.filter(
        (person) =>
          (!deputiesOnly || person.role === "DEPUTY") &&
          person.name.toLowerCase().includes(
            search.toLowerCase(),
          ),
      );
    }

    const response = await usersService.usersList(
      {
        page_size: 30,
        is_active: true,
        role: deputiesOnly ? "DEPUTY" : undefined,
        search: search.trim() || undefined,
      },
      signal,
    );

    return response.results.map((user) => ({
      id: user.id,
      name: user.full_name,
    }));
  },
};

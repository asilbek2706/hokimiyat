import type {
  OrganizationModule,
  OrganizationRecord,
  OrganizationForm,
} from "@/features/organization/types/organization.types";

export const demoStaff = [
  {
    id: "employee-1",
    name: "Aziz Karimov",
    role: "DEPUTY",
  },
  {
    id: "employee-2",
    name: "Sardor Rahimov",
    role: "DEPUTY",
  },
  {
    id: "employee-3",
    name: "Dilshod Alimov",
    role: "EXECUTOR",
  },
  {
    id: "employee-4",
    name: "Malika Saidova",
    role: "EXECUTOR",
  },
];

export const demoOrganization: Record<
  OrganizationModule,
  OrganizationRecord[]
> = {
  directions: [
    {
      id: "direction-1",
      name: "Moliya va iqtisodiyot",
      code: "FINANCE",
      deputy: "employee-1",
    },
    {
      id: "direction-2",
      name: "Qishloq xo'jaligi",
      code: "AGRICULTURE",
      deputy: "employee-2",
    },
    {
      id: "direction-3",
      name: "Investitsiyalar",
      code: "INVESTMENT",
    },
    {
      id: "direction-4",
      name: "Ijtimoiy soha",
      code: "SOCIAL",
    },
  ],

  mahallas: [
    {
      id: "mahalla-1",
      name: "Navbahor",
      manager: "employee-3",
      active: true,
    },
    {
      id: "mahalla-2",
      name: "Do'stlik",
      manager: "employee-4",
      active: true,
    },
    {
      id: "mahalla-3",
      name: "Bunyodkor",
      active: true,
    },
    {
      id: "mahalla-4",
      name: "Mustaqillik",
      active: false,
    },
  ],

  groups: [
    {
      id: "group-1",
      name: "Navbahor ijro nazorati",
      telegram_id: "-1000000000001",
      mahalla: "mahalla-1",
      direction: "direction-1",
      status: "ACTIVE",
    },
    {
      id: "group-2",
      name: "Qishloq xo'jaligi ishchi guruhi",
      telegram_id: "-1000000000002",
      direction: "direction-2",
      status: "PENDING",
    },
  ],
};

export function getDemoRecords(module: OrganizationModule) {
  return demoOrganization[module].map((item) => ({
    ...item,

    deputy_name: demoStaff.find(
      (person) => person.id === item.deputy,
    )?.name,

    manager_name: demoStaff.find(
      (person) => person.id === item.manager,
    )?.name,

    direction_name: demoOrganization.directions.find(
      (direction) => direction.id === item.direction,
    )?.name,

    mahalla_name: demoOrganization.mahallas.find(
      (mahalla) => mahalla.id === item.mahalla,
    )?.name,
  }));
}

export function saveDemoRecord(
  module: OrganizationModule,
  form: OrganizationForm,
  id?: string,
) {
  const records = demoOrganization[module];

  if (
    module === "directions" &&
    records.some(
      (item) => item.id !== id && item.code === form.code,
    )
  ) {
    throw new Error("Ushbu yo'nalish kodi mavjud.");
  }

  if (
    module === "groups" &&
    records.some(
      (item) =>
        item.id !== id &&
        item.telegram_id === form.telegram_id,
    )
  ) {
    throw new Error("Ushbu Telegram ID mavjud.");
  }

  if (module === "mahallas" && form.manager) {
    records.forEach((item) => {
      if (item.id !== id && item.manager === form.manager) {
        item.manager = null;
      }
    });
  }

  const record: OrganizationRecord = {
    ...form,
    id: id || crypto.randomUUID(),
  };

  const index = records.findIndex(
    (item) => item.id === record.id,
  );

  if (index >= 0) {
    records[index] = record;
  } else {
    records.unshift(record);
  }

  return record;
}

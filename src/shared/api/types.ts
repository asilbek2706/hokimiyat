import type {
  components,
  paths,
} from "./generated/schema";

export type ApiSchemas = components["schemas"];

export type ApiPaths = paths;

export type ApiSchema<K extends keyof ApiSchemas> =
  ApiSchemas[K];

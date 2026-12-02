import { z } from "zod";
import contract from "../data/public-api.openapi.json";
import settings from "../../../../app/modules/i18n/messages/en/settings.json";

const METHODS = ["get", "post", "put", "patch", "delete"] as const;
const KEY_OPERATION = "get_me";
const SCOPE_SEPARATOR = ":";
const ERROR_REF = "#/components/responses/Error";
const PATH_OPEN = "{";
const PATH_CLOSE = "}";

const SchemaNode = z.looseObject({
  type: z.union([z.string(), z.array(z.string())]).optional(),
  enum: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
  items: z.unknown().optional(),
  anyOf: z.array(z.unknown()).optional(),
  format: z.string().optional(),
  minimum: z.number().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
  required: z.array(z.string()).optional(),
});

const ParameterSchema = z.object({
  name: z.string().min(1),
  in: z.enum(["path", "query"]),
  required: z.boolean(),
  description: z.string().min(1),
  schema: z.unknown(),
});

const BodyPropertySchema = z.looseObject({ description: z.string().min(1) });

const ErrorRefSchema = z.strictObject({ $ref: z.literal(ERROR_REF) });

const SuccessSchema = z.object({
  content: z.object({ "application/json": z.object({ schema: z.unknown(), example: z.unknown() }) }),
});

const OperationSchema = z.object({
  operationId: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().min(1),
  tags: z.tuple([z.string().min(1)]),
  "x-required-scope": z.string().min(1).optional(),
  "x-required-role": z.literal("admin").optional(),
  deprecated: z.boolean().optional(),
  "x-sunset": z.string().optional(),
  parameters: z.array(ParameterSchema),
  requestBody: z
    .object({
      content: z.object({
        "application/json": z.object({
          schema: z.object({
            properties: z.record(z.string(), BodyPropertySchema),
            required: z.array(z.string()).optional(),
          }),
        }),
      }),
    })
    .optional(),
  responses: z.object({ "200": SuccessSchema }).catchall(ErrorRefSchema),
});

const DocumentSchema = z.object({
  openapi: z.literal("3.1.0"),
  servers: z.tuple([z.object({ url: z.string().min(1) })]),
  tags: z.array(z.object({ name: z.string().min(1), description: z.string().min(1) })).min(1),
  components: z.object({
    responses: z.strictObject({
      Error: z.object({
        description: z.string().min(1),
        content: z.object({ "application/json": z.object({ schema: z.unknown(), example: z.unknown() }) }),
      }),
    }),
  }),
  paths: z.record(z.string(), z.partialRecord(z.enum(METHODS), OperationSchema)),
});

const ScopeCopySchema = z.object({
  api: z.object({
    scopes: z.record(z.string(), z.object({ label: z.string().min(1), hint: z.string().min(1) })),
  }),
});

export interface ApiParameter {
  name: string;
  in: "path" | "query" | "body";
  required: boolean;
  type: string;
  description: string;
}

export interface ApiOperation {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  scope: string | undefined;
  adminOnly: boolean;
  deprecated: boolean;
  parameters: ApiParameter[];
  curl: string;
  example: string;
  tag: string;
}

export interface ApiGroup {
  id: string;
  name: string;
  description: string;
  reads: string[];
  writes: string[];
  adminOnly: boolean;
  operations: ApiOperation[];
}

export interface ApiScope {
  scope: string;
  label: string;
  hint: string;
  operations: number;
}

const document = DocumentSchema.parse(contract);
const scopeCopy = ScopeCopySchema.parse(settings).api.scopes;

export const API_BASE_PATH = document.servers[0].url;

function node(raw: unknown): z.infer<typeof SchemaNode> {
  return SchemaNode.parse(raw);
}

function isNullType(raw: unknown): boolean {
  return node(raw).type === "null";
}

function typeLabel(raw: unknown): string {
  const schema = node(raw);
  if (schema.enum !== undefined) return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
  if (schema.anyOf !== undefined) {
    const nullable = schema.anyOf.some(isNullType);
    const label = schema.anyOf
      .filter((option) => !isNullType(option))
      .map(typeLabel)
      .join(" | ");
    return nullable ? `${label} or null` : label;
  }
  if (Array.isArray(schema.type)) {
    const label = schema.type.filter((type) => type !== "null").join(" | ");
    return schema.type.includes("null") ? `${label} or null` : label;
  }
  if (schema.type === "array") return `${typeLabel(schema.items)}[]`;
  if (schema.format === "date-time") return "date-time";
  if (schema.type === undefined) return "any";
  return schema.type;
}

function sampleValue(name: string, raw: unknown): unknown {
  const schema = node(raw);
  if (schema.enum !== undefined) return schema.enum[0];
  if (schema.anyOf !== undefined)
    return sampleValue(
      name,
      schema.anyOf.find((option) => !isNullType(option)),
    );
  if (schema.type === "integer" || schema.type === "number") return schema.minimum ?? 1;
  if (schema.type === "boolean") return true;
  if (schema.type === "array") return [sampleValue(name, schema.items)];
  if (schema.type === "object") return {};
  return `<${name}>`;
}

function fromPathSegment(segment: string): string | undefined {
  if (!segment.startsWith(PATH_OPEN) || !segment.endsWith(PATH_CLOSE)) return undefined;
  return segment.slice(PATH_OPEN.length, -PATH_CLOSE.length);
}

function curlFor(method: string, path: string, operation: z.infer<typeof OperationSchema>): string {
  const url = path
    .split("/")
    .map((segment) => {
      const name = fromPathSegment(segment);
      return name === undefined ? segment : `<${name}>`;
    })
    .join("/");
  const query = operation.parameters
    .filter((parameter) => parameter.in === "query" && parameter.required)
    .map((parameter) => `${parameter.name}=${String(sampleValue(parameter.name, parameter.schema))}`);
  const address = `https://your-instance${API_BASE_PATH}${url}${query.length > 0 ? `?${query.join("&")}` : ""}`;
  const lines = [`curl -H "Authorization: Bearer $SYNTHSEEK_KEY" \\`];
  const body = operation.requestBody?.content["application/json"].schema;
  if (body !== undefined) {
    const names = Object.keys(body.properties);
    const required = body.required ?? [];
    const sent = required.length > 0 ? required : names.slice(0, 1);
    const payload = Object.fromEntries(sent.map((name) => [name, sampleValue(name, body.properties[name])]));
    lines.push(`  -X ${method.toUpperCase()} -H "Content-Type: application/json" \\`);
    lines.push(`  -d '${JSON.stringify(payload)}' \\`);
  } else if (method !== "get") {
    lines.push(`  -X ${method.toUpperCase()} \\`);
  }
  lines.push(`  "${address}"`);
  return lines.join("\n");
}

function parametersOf(operation: z.infer<typeof OperationSchema>): ApiParameter[] {
  const listed: ApiParameter[] = operation.parameters.map((parameter) => ({
    name: parameter.name,
    in: parameter.in,
    required: parameter.required,
    type: typeLabel(parameter.schema),
    description: parameter.description,
  }));
  const body = operation.requestBody?.content["application/json"].schema;
  if (body === undefined) return listed;
  const required = body.required ?? [];
  return [
    ...listed,
    ...Object.entries(body.properties).map(([name, property]): ApiParameter => ({
      name,
      in: "body",
      required: required.includes(name),
      type: typeLabel(property),
      description: property.description,
    })),
  ];
}

function operationsOf(): ApiOperation[] {
  return Object.entries(document.paths).flatMap(([path, methods]) =>
    METHODS.flatMap((method) => {
      const operation = methods[method];
      if (operation === undefined) return [];
      const scope = operation["x-required-scope"];
      if (scope === undefined && operation.operationId !== KEY_OPERATION) {
        throw new Error(`The public API contract gives ${operation.operationId} no required scope`);
      }
      return [
        {
          id: operation.operationId,
          method: method.toUpperCase(),
          path,
          summary: operation.summary,
          description: operation.description,
          scope,
          adminOnly: operation["x-required-role"] === "admin",
          deprecated: operation.deprecated === true,
          parameters: parametersOf(operation),
          curl: curlFor(method, path, operation),
          example: JSON.stringify(operation.responses["200"].content["application/json"].example, null, 2),
          tag: operation.tags[0],
        },
      ];
    }),
  );
}

const operations = operationsOf();

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function scopesWith(group: ApiOperation[], action: string): string[] {
  return unique(
    group.flatMap((operation) =>
      operation.scope !== undefined && operation.scope.endsWith(`${SCOPE_SEPARATOR}${action}`) ? [operation.scope] : [],
    ),
  );
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .split(" ")
    .filter((word) => word.length > 0)
    .join("-");
}

export const API_GROUPS: ApiGroup[] = document.tags.map((tag) => {
  const members = operations.filter((operation) => operation.tag === tag.name);
  if (members.length === 0) throw new Error(`The public API tag ${tag.name} has no operation`);
  return {
    id: `group-${slug(tag.name)}`,
    name: tag.name,
    description: tag.description,
    reads: scopesWith(members, "read"),
    writes: scopesWith(members, "write"),
    adminOnly: members.every((operation) => operation.adminOnly),
    operations: members,
  };
});

const untagged = operations.filter((operation) => !document.tags.some((tag) => tag.name === operation.tag));
if (untagged.length > 0) {
  throw new Error(
    `The public API contract tags ${untagged.map((operation) => operation.id).join(", ")} with no declared tag`,
  );
}

function copyKey(scope: string): string {
  const [category, action] = scope.split(SCOPE_SEPARATOR);
  if (category === undefined || action === undefined) throw new Error(`The public API scope ${scope} has no action`);
  return `${category}${action.charAt(0).toUpperCase()}${action.slice(1)}`;
}

export const API_SCOPES: ApiScope[] = unique(
  operations.flatMap((operation) => (operation.scope === undefined ? [] : [operation.scope])),
).map((scope) => {
  const copy = scopeCopy[copyKey(scope)];
  if (copy === undefined) throw new Error(`The settings copy has no label for the ${scope} scope`);
  return {
    scope,
    label: copy.label,
    hint: copy.hint,
    operations: operations.filter((operation) => operation.scope === scope).length,
  };
});

export const API_ERROR_EXAMPLE = JSON.stringify(
  document.components.responses.Error.content["application/json"].example,
  null,
  2,
);

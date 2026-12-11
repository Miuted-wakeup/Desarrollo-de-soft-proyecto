import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

const OPENAPI_YAML_PATH = path.resolve(__dirname, "../../../docs/openapi.yaml");

export const openApiYaml: string = fs.readFileSync(OPENAPI_YAML_PATH, "utf8");
export const openApiSpec: Record<string, unknown> = YAML.parse(openApiYaml) as Record<
  string,
  unknown
>;

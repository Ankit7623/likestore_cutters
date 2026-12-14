import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const rootDir = process.cwd();
const postgresSchemaPath = path.join(rootDir, "prisma", "schema.prisma");
const sqliteSchemaPath = path.join(
  rootDir,
  "prisma",
  "schema.sqlite.prisma"
);
const generatedSchemaPath = path.join(
  rootDir,
  "node_modules",
  ".prisma",
  "client",
  "schema.prisma"
);
const generatedClientIndexPath = path.join(
  rootDir,
  "node_modules",
  ".prisma",
  "client",
  "index.js"
);
const prismaCliPath = path.join(rootDir, "node_modules", "prisma", "build", "index.js");

function readDatabaseUrlFromEnvFile() {
  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) return "";

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = /^DATABASE_URL\s*=\s*(.+)$/.exec(line);
    if (!match) continue;
    let value = match[1].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return "";
}

function buildSqliteSchema(postgresSchema) {
  const replaced = postgresSchema.replace(
    /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*")postgresql(")/,
    "$1sqlite$2"
  );
  if (replaced === postgresSchema) {
    throw new Error(
      'Unable to derive SQLite schema from prisma/schema.prisma (expected provider = "postgresql").'
    );
  }
  return replaced;
}

function main() {
  if (!fs.existsSync(postgresSchemaPath)) {
    throw new Error(`Missing Prisma schema at ${postgresSchemaPath}`);
  }

  const args = new Set(process.argv.slice(2));
  const forcePostgres = args.has("--postgres");
  const forceSqlite = args.has("--sqlite");
  const forceGenerate = args.has("--force");
  if (forcePostgres && forceSqlite) {
    throw new Error("Choose either --postgres or --sqlite, not both.");
  }

  const resolvedDatabaseUrl = (
    process.env.DATABASE_URL?.trim() || readDatabaseUrlFromEnvFile()
  ).toLowerCase();
  const usePostgres =
    !forceSqlite &&
    (forcePostgres || !resolvedDatabaseUrl.startsWith("file:"));
  const postgresSchema = fs.readFileSync(postgresSchemaPath, "utf8");
  const sqliteSchema = usePostgres ? "" : buildSqliteSchema(postgresSchema);
  if (!usePostgres) {
    fs.mkdirSync(path.dirname(sqliteSchemaPath), { recursive: true });
    if (
      !fs.existsSync(sqliteSchemaPath) ||
      fs.readFileSync(sqliteSchemaPath, "utf8") !== sqliteSchema
    ) {
      fs.writeFileSync(sqliteSchemaPath, sqliteSchema, "utf8");
    }
  }
  const targetSchemaPath = usePostgres ? postgresSchemaPath : sqliteSchemaPath;
  const targetSchemaContent = usePostgres ? postgresSchema : sqliteSchema;
  const targetLabel = usePostgres ? "postgresql" : "sqlite";

  if (
    !forceGenerate &&
    fs.existsSync(generatedSchemaPath) &&
    fs.existsSync(generatedClientIndexPath)
  ) {
    const currentGeneratedSchema = fs.readFileSync(generatedSchemaPath, "utf8");
    if (currentGeneratedSchema === targetSchemaContent) {
      console.log(
        `[prepare-prisma] @prisma/client already matches ${targetLabel} schema.`
      );
      return;
    }
  }

  if (!fs.existsSync(prismaCliPath)) {
    console.warn(
      "[prepare-prisma] Prisma CLI not found in node_modules; skipping generate."
    );
    return;
  }

  console.log(
    `[prepare-prisma] Generating @prisma/client for ${targetLabel} (${path.relative(rootDir, targetSchemaPath)})...`
  );

  const result = spawnSync(
    process.execPath,
    [prismaCliPath, "generate", "--schema", targetSchemaPath],
    {
      cwd: rootDir,
      stdio: "inherit",
      env: process.env,
    }
  );

  if (result.status !== 0) {
    if (process.platform === "win32") {
      console.error(
        "[prepare-prisma] If Prisma failed with EPERM on query_engine-windows.dll.node, stop any running `next dev` / Node processes locking the engine DLL and retry."
      );
    }
    process.exit(result.status ?? 1);
  }
}

main();

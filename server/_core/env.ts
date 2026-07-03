export const ENV = {
  appId: process.env.VITE_APP_ID ?? "edu-rec-local",
  cookieSecret: process.env.JWT_SECRET || "default_local_secret_key_needs_to_be_long_enough",
  databaseUrl: process.env.DATABASE_URL || "sqlite://sqlite.db",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "dev-user-123",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};

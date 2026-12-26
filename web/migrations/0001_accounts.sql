-- Runs of people who only gave a name (used while no sign-in is set up).
CREATE TABLE IF NOT EXISTS runs (name TEXT NOT NULL, started INTEGER NOT NULL, seed INTEGER NOT NULL, n INTEGER NOT NULL, done INTEGER NOT NULL, saved INTEGER NOT NULL, session TEXT NOT NULL, PRIMARY KEY (name, started, seed));

-- Sign-in: the tables of better-auth 1.7. Its token, password, address and browser columns stay empty (see auth.ts).
CREATE TABLE "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" integer not null, "image" text, "createdAt" date not null, "updatedAt" date not null);
CREATE TABLE "session" ("id" text not null primary key, "expiresAt" date not null, "token" text not null unique, "createdAt" date not null, "updatedAt" date not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);
CREATE TABLE "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date not null, "updatedAt" date not null);
CREATE TABLE "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" date not null, "createdAt" date not null, "updatedAt" date not null);
CREATE INDEX "session_userId_idx" ON "session" ("userId");
CREATE INDEX "account_userId_idx" ON "account" ("userId");
CREATE UNIQUE INDEX "account_provider_idx" ON "account" ("providerId", "accountId");
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");

-- Runs of people who signed in. Deleting a user deletes their runs.
CREATE TABLE "run" ("user_id" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE, started INTEGER NOT NULL, seed INTEGER NOT NULL, n INTEGER NOT NULL, done INTEGER NOT NULL, saved INTEGER NOT NULL, session TEXT NOT NULL, PRIMARY KEY (user_id, started, seed));

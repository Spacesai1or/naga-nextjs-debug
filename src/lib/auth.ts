"use client";

import { createAuthManager } from "@lit-protocol/auth/src/lib/AuthManager/auth-manager";
import { localStorage } from "@lit-protocol/auth/src/lib/storage/localStorage";
import { createLitClient } from "@lit-protocol/lit-client";
import type { Account } from "viem";

type AuthManager = ReturnType<typeof createAuthManager>;
type LitClient = Awaited<ReturnType<typeof createLitClient>>;

let authManagerInstance: AuthManager | null = null;
let litClientInstance: LitClient | null = null;

export function getAuthManager(): AuthManager {
  if (!authManagerInstance) {
    authManagerInstance = createAuthManager({
      storage: localStorage({
        appName: "v8-nextjs-test",
        networkName: "naga-dev",
      }),
    });
  }

  return authManagerInstance;
}

export async function getLitClient(): Promise<LitClient> {
  if (!litClientInstance) {
    const { nagaDev } = await import("@lit-protocol/networks");
    litClientInstance = await createLitClient({
      network: nagaDev
    });
  }
  return litClientInstance;
}

/**
 * Creates an EOA authentication context for decryption and Lit Action execution
 * Based on the pattern from js-sdk/packages/e2e/src/tickets/v7-encrypt-decrypt-compatability.spec.ts
 */
export async function createEoaAuthContext({
  account,
  domain = "localhost",
  statement = "Decrypt test data",
}: {
  account: Account;
  domain?: string;
  statement?: string;
}) {
  const authManager = getAuthManager();
  const litClient = await getLitClient();

  const authContext = await authManager.createEoaAuthContext({
    config: {
      account: account,
    },
    authConfig: {
      domain,
      statement,
      expiration: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(), // 24 hours
      resources: [
        ["access-control-condition-decryption", "*"],
        ["lit-action-execution", "*"],
      ],
    },
    litClient,
  });

  return authContext;
}

/**
 * Decrypts data using unified access control conditions
 * Based on the pattern from js-sdk/packages/e2e/src/tickets/v7-encrypt-decrypt-compatability.spec.ts
 */
export async function decryptData({
  encryptedData,
  unifiedAccessControlConditions,
  authContext,
  chain = "ethereum",
}: {
  encryptedData: any;
  unifiedAccessControlConditions: any;
  authContext: any;
  chain?: string;
}) {
  const litClient = await getLitClient();

  const decryptedResponse = await litClient.decrypt({
    data: encryptedData,
    unifiedAccessControlConditions,
    authContext,
    chain,
  });

  return decryptedResponse;
}

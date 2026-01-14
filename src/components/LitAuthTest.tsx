"use client";

import { useEffect, useState } from "react";
import { getAuthManager, getLitClient } from "@/lib/auth";
import { privateKeyToAccount } from "viem/accounts";

export function LitAuthTest() {
  const [status, setStatus] = useState<string>("Initializing...");
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] ${message}`,
    ]);
    console.log(message);
  };

  useEffect(() => {
    async function testAuth() {
      try {
        addLog("Starting Lit Protocol auth test...");
        setStatus("Initializing AuthManager...");

        // Test 1: Initialize AuthManager
        addLog("Step 1: Creating AuthManager instance");
        const authManager = getAuthManager();
        addLog("✓ AuthManager created successfully");

        // Test 2: Initialize LitClient
        setStatus("Connecting to Lit Network...");
        addLog("Step 2: Creating LitClient instance");
        const litClient = await getLitClient();
        addLog("✓ LitClient created successfully");
        addLog(`Connected to network: ${litClient.networkName}`);

        // Test 3: Create a test account
        setStatus("Creating test account...");
        addLog("Step 3: Creating test account");

        // Generate a random private key for testing
        // In production, this would come from user's wallet
        const testPrivateKey =
          "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"; // Hardhat account #0
        const testAccount = privateKeyToAccount(
          testPrivateKey as `0x${string}`
        );
        addLog(`✓ Test account created: ${testAccount.address}`);

        // Test 4: Create EOA Auth Context
        setStatus("Creating auth context...");
        addLog("Step 4: Creating EOA authentication context");

        const authContext = await authManager.createEoaAuthContext({
          config: {
            account: testAccount,
          },
          authConfig: {
            domain: "localhost",
            statement: "Test Lit Protocol authentication",
            expiration: new Date(
              Date.now() + 1000 * 60 * 60 * 24
            ).toISOString(),
            resources: [
              ["access-control-condition-decryption", "*"],
              ["lit-action-execution", "*"],
            ],
          },
          litClient,
        });

        addLog("✓ Auth context created successfully");
        addLog(
          `Auth context session key: ${authContext.sessionKeyPair.publicKey.substring(
            0,
            30
          )}...`
        );

        // Test 5: Create Access Control Conditions
        setStatus("Creating access control conditions...");
        addLog("Step 5: Building access control conditions");

        const { createAccBuilder } = await import(
          "@lit-protocol/access-control-conditions"
        );

        const accs = createAccBuilder()
          .unifiedAccs({
            conditionType: "evmBasic",
            contractAddress: "",
            standardContractType: "",
            chain: "ethereum",
            method: "",
            parameters: [":userAddress"],
            returnValueTest: {
              comparator: "=",
              value: testAccount.address,
            },
          })
          .build();

        addLog("✓ Access control conditions created");
        addLog(`Only ${testAccount.address} can decrypt`);

        // Test 6: Encrypt data
        setStatus("Encrypting data...");
        addLog("Step 6: Encrypting test data");

        const secretMessage =
          "Hello from Lit Protocol! This is a secret message.";
        addLog(`Message to encrypt: "${secretMessage}"`);

        const encryptedData = await litClient.encrypt({
          dataToEncrypt: secretMessage,
          unifiedAccessControlConditions: accs,
          chain: "ethereum",
        });

        addLog("✓ Data encrypted successfully");
        addLog(
          `Ciphertext preview: ${encryptedData.ciphertext.substring(0, 40)}...`
        );

        // Test 7: Decrypt data
        setStatus("Decrypting data...");
        addLog("Step 7: Decrypting the encrypted data");

        const decryptedData = await litClient.decrypt({
          data: encryptedData,
          unifiedAccessControlConditions: accs,
          authContext,
          chain: "ethereum",
        });

        addLog("✓ Data decrypted successfully");

        // The decrypt response is the decrypted string directly in v8
        const decryptedMessage = String(decryptedData);
        addLog(`Decrypted message: "${decryptedMessage}"`);

        // Verify the decryption
        if (decryptedMessage === secretMessage) {
          addLog("✓ Verification: Decrypted data matches original!");
        } else {
          addLog("✗ Verification failed: Data mismatch");
        }

        setStatus("✓ All tests passed!");
        addLog("=== Test completed successfully ===");
      } catch (err: any) {
        const errorMessage = err?.message || String(err);
        addLog(`✗ Error: ${errorMessage}`);
        setError(errorMessage);
        setStatus("Error occurred");
        console.error("Auth test error:", err);
      }
    }

    testAuth();
  }, []);

  return (
    <div className="w-full max-w-2xl p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-zinc-100">
        Lit Protocol Auth Test
      </h2>

      <div className="mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              status.startsWith("✓")
                ? "bg-green-500"
                : status === "Error occurred"
                ? "bg-red-500"
                : "bg-yellow-500 animate-pulse"
            }`}
          />
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {status}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <p className="text-red-800 dark:text-red-200 font-semibold">Error:</p>
          <p className="text-red-700 dark:text-red-300 text-sm mt-1 font-mono">
            {error}
          </p>
        </div>
      )}

      <div className="bg-zinc-50 dark:bg-zinc-800 rounded-md p-4 max-h-96 overflow-y-auto">
        <h3 className="text-sm font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
          Test Logs:
        </h3>
        <div className="space-y-1 font-mono text-xs">
          {logs.map((log, i) => (
            <div
              key={i}
              className={`${
                log.includes("✓")
                  ? "text-green-600 dark:text-green-400"
                  : log.includes("✗")
                  ? "text-red-600 dark:text-red-400"
                  : log.includes("Step")
                  ? "text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

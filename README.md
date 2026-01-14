1. `pnpm i`
2. `pnpm dev`
3. Open [http://localhost:3000](http://localhost:3000) in your browser

```ts
## Error Type
Console TypeError

## Error Message
timestamp.writeBigUInt64BE is not a function


    at async testAuth (src/components/LitAuthTest.tsx:130:31)

## Code Frame
  128 |         addLog("Step 7: Decrypting the encrypted data");
  129 |
> 130 |         const decryptedData = await litClient.decrypt({
      |                               ^
  131 |           data: encryptedData,
  132 |           unifiedAccessControlConditions: accs,
  133 |           authContext,

Next.js version: 16.1.1 (Turbopack)
```

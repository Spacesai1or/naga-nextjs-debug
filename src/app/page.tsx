import { LitAuthTest } from "@/components/LitAuthTest";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-8">
      <main className="w-full max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Lit Protocol v8 Next.js Test
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Testing authentication and encryption with Lit Protocol
          </p>
        </div>
        <LitAuthTest />
      </main>
    </div>
  );
}

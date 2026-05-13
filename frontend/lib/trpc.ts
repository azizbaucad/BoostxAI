"use client";

import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";

// AppRouter type is kept in sync via shared type export.
// Import as `import type { AppRouter } from "@/types/trpc"` once backend is built.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppRouter = any;

export const trpc = createTRPCReact<AppRouter>();

export function createTrpcClient(token?: string) {
  return trpc.createClient({
    transformer: superjson,
    links: [
      httpBatchLink({
        url: process.env.NEXT_PUBLIC_API_URL
          ? `${process.env.NEXT_PUBLIC_API_URL}/trpc`
          : "http://localhost:3001/trpc",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    ],
  });
}

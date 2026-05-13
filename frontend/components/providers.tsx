"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query-client";
import { PostHogProvider } from "@/components/providers/posthog-provider";
import { I18nProvider } from "@/components/providers/i18n-provider";
import { ThemeProvider } from "@/lib/theme-context";
import type { ReactNode } from "react";
import { MotionLayout } from "@/components/ui/motion-layout";

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <PostHogProvider>
            <MotionLayout>{children}</MotionLayout>
          </PostHogProvider>
        </I18nProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

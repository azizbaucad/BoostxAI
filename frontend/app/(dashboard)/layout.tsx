import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { CommandPalette } from "@/components/ui/command-palette";
import { MotionLayout } from "@/components/ui/motion-layout";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row h-screen bg-bg-base overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
        <MotionLayout>
          {children}
        </MotionLayout>
      </main>
      <BottomNav />
      <CommandPalette />
    </div>
  );
}

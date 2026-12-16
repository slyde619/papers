import { Suspense } from "react";
import { TabBar } from "@/components/app/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg">
      {/* usePathname needs Suspense */}
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
      <div className="pb-[calc(60px+env(safe-area-inset-bottom,0px)+24px)] lg:pb-12 lg:pl-[240px]">{children}</div>
    </div>
  );
}

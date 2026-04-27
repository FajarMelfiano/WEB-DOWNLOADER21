import { ReactNode } from "react";

import { AppHeader } from "@/components/app-header";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen py-6">
      <div className="shell space-y-6">
        <AppHeader />
        {children}
      </div>
    </div>
  );
}

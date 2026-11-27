import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/AppHeader";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppSectionLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader showRoleSwitcher />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}

import { AppHeader } from "@/components/shared/AppHeader";
import { APP_NAME } from "@/lib/constants";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader showRoleSwitcher={false} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-muted/40 py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {APP_NAME} · Plataforma regional de transporte público para Puno, Perú
          (datos referenciales de demostración).
        </div>
      </footer>
    </div>
  );
}

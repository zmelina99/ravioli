import { Badge } from "@/components/atoms/badge";
import { Logo } from "@/components/atoms/logo";

export function SiteHeader() {
  return (
    <header className="border-b bg-card">
      <div className="flex h-14 items-center justify-between px-4 md:px-12">
        <p className="flex items-center gap-2 font-semibold">
          <Logo className="size-6" />
          Ravioli
        </p>
        <Badge variant="outline" className="border-brand/50 bg-brand-soft">
          Demo data
        </Badge>
      </div>
    </header>
  );
}

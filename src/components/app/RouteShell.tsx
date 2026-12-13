import { type ReactNode } from "react";
import { useNavigate } from "react-router";
import { AppHeader } from "@/components/app/AppHeader";
import { AppShell, type AppSection } from "@/components/app/AppShell";
import { InShell } from "@/components/app/PageContainer";

/**
 * A page that has its own address (Saints, Settings, the Life and Service Guide) inside the same header and tab bar
 * as the five tabs. The installed app has no browser back button, so a page without the tab bar is a dead end.
 */
export function RouteShell({ section, children }: { section: AppSection; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <AppShell header={<AppHeader compact />} section={section} onSectionChange={(next) => navigate(`/${next}`)}>
      <InShell.Provider value={true}>{children}</InShell.Provider>
    </AppShell>
  );
}

import { type ReactNode } from "react";
import { useNavigate } from "react-router";
import { AppHeader } from "@/components/app/AppHeader";
import { AppShell, type AppSection } from "@/components/app/AppShell";
import { InShell } from "@/components/app/PageContainer";

/**
 * A page that has its own address (Saints, Settings, About, a feast) inside the same header and tab bar as the five
 * tabs, with the tab it belongs to lit. The installed app has no browser back button, so a page without the tab bar
 * is a dead end. Set pageHasMain when the page draws its own main landmark, so there is only one.
 */
export function RouteShell({ section, children, pageHasMain = false }: { section: AppSection; children: ReactNode; pageHasMain?: boolean }) {
  const navigate = useNavigate();
  return (
    <AppShell header={<AppHeader compact />} section={section} onSectionChange={(next) => navigate(`/${next}`)} pageHasMain={pageHasMain}>
      <InShell.Provider value={true}>{children}</InShell.Provider>
    </AppShell>
  );
}

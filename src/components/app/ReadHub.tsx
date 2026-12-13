import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyReadings } from "@/components/app/DailyReadings";
import { OrthodoxBible } from "@/components/app/OrthodoxBible";
import { ReadingPlans } from "@/components/app/ReadingPlans";
import { LauncherIntro } from "@/components/app/SectionLauncher";
import { t } from "@/i18n";
import css from "./ReadHub.module.css";

export type ReadTab = "daily" | "bible" | "plans";

export function ReadHub({
  tab,
  onTabChange,
}: {
  tab: ReadTab;
  onTabChange: (t: ReadTab) => void;
}) {
  return (
    <div className={css.hub}>
      <LauncherIntro title={t("read.title")} />

      <Tabs value={tab} onValueChange={(value) => onTabChange(value as ReadTab)}>
        <TabsList className={css.tabs}>
          <TabsTrigger value="daily" className={css.tab}>Daily</TabsTrigger>
          <TabsTrigger value="bible" className={css.tab}>Bible</TabsTrigger>
          <TabsTrigger value="plans" className={css.tab}>Plans</TabsTrigger>
        </TabsList>
        <TabsContent value="daily" className={css.panel}><DailyReadings /></TabsContent>
        <TabsContent value="bible" className={css.panel}><OrthodoxBible /></TabsContent>
        <TabsContent value="plans" className={css.panel}><ReadingPlans /></TabsContent>
      </Tabs>
    </div>
  );
}

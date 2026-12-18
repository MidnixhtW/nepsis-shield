import { lazy, Suspense } from "react";
import { ChunkBoundary } from "@/components/app/ChunkBoundary";
import { OfflineDaysKeeper } from "@/components/app/OfflineDaysKeeper";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "@/components/app/ThemeProvider";
import { AccessibilityPreferences } from "@/components/app/AccessibilityPreferences";
import { ScrollToTop } from "@/components/app/ScrollToTop";
import { ConnectionStatusBanner } from "@/components/app/ConnectionStatusBanner";
import { AudioProvider } from "@/components/app/AudioProvider";
import { ReminderTapRouter } from "@/components/app/ReminderTapRouter";
import { WidgetRouteRouter } from "@/components/app/WidgetRouteRouter";
import { ParishLinkReceiver } from "@/components/app/ParishLinkReceiver";
import { IsonSync } from "@/components/app/IsonSync";
import { RouteMetaSync } from "@/components/app/RouteMetaSync";

import { isPhilokaliaUnlocked } from "@/lib/philokaliaUnlock";
import { RouteShell } from "@/components/app/RouteShell";

// Pages other than Today load on demand, keeping the first download small.
// The landing page and the app are separate chunks, so a first visit downloads only what it shows.
// The tabs are not fetched ahead here: the service worker already stores every file in asset-list.json for offline
// use, and running the tabs' code on a page that does not show them only slows that page's first paint.
const Index = lazy(() => import("./pages/Index"));
const Home = lazy(() => import("./pages/Home"));
const Privacy = lazy(() => import("./pages/Privacy"));
const About = lazy(() => import("./pages/About"));
const Legal = lazy(() => import("./pages/Legal"));
const Download = lazy(() => import("./pages/Download"));
const FieldManual = lazy(() => import("./pages/FieldManual"));
const ReleaseNotes = lazy(() => import("./pages/ReleaseNotes"));
const Saints = lazy(() => import("@/pages/Saints"));
const Settings = lazy(() => import("@/pages/Settings"));
const PhilokaliaGuide = lazy(() => import("@/pages/PhilokaliaGuide"));
const ChurchGuide = lazy(() => import("@/pages/ChurchGuide"));
const Pause = lazy(() => import("@/pages/Pause"));

const queryClient = new QueryClient();

// Cookie-free visit counts (Vercel Web Analytics), only on the public website: not in the
// Android app, local builds, or tests. The script is served from the site's own domain.
const countVisits =
  import.meta.env.PROD &&
  typeof window !== "undefined" &&
  /(^|\.)nepsisshield\.com$|\.vercel\.app$/.test(window.location.hostname);

// Browsers that ask not to be tracked (Do Not Track or Global Privacy Control) are not counted at all.
const asksNotToBeTracked =
  typeof navigator !== "undefined" &&
  ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true || navigator.doNotTrack === "1");

// Only the page's path is counted: the part after "?" or "#" can hold a prayer group's private invite link.
function pathOnly(event: BeforeSendEvent): BeforeSendEvent | null {
  if (asksNotToBeTracked) return null;
  const url = new URL(event.url);
  return { ...event, url: `${url.origin}${url.pathname}` };
}

function PhilokaliaRoute() {
  return isPhilokaliaUnlocked() ? <RouteShell section="learn"><PhilokaliaGuide /></RouteShell> : <NotFound />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AccessibilityPreferences />
      <AudioProvider>
        <OfflineDaysKeeper />
        <Toaster />
        {countVisits ? <Analytics mode="production" beforeSend={pathOnly} /> : null}
        <BrowserRouter>
          <ConnectionStatusBanner />
          <ScrollToTop />
          <RouteMetaSync />
          <ReminderTapRouter />
          <WidgetRouteRouter />
          <ParishLinkReceiver />
          <IsonSync />
          <ChunkBoundary>
          <Suspense fallback={<div className="boot-shell" role="status" aria-label="Loading Nepsis Shield" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            {/* Every page past the landing page keeps the tab bar, with the tab it belongs to lit. */}
            <Route path="/privacy" element={<RouteShell section="me"><Privacy /></RouteShell>} />
            <Route path="/about" element={<RouteShell section="me" pageHasMain><About /></RouteShell>} />
            <Route path="/privacy-policy" element={<RouteShell section="me"><Legal doc="privacy" /></RouteShell>} />
            <Route path="/terms" element={<RouteShell section="me"><Legal doc="terms" /></RouteShell>} />
            <Route path="/cookies" element={<RouteShell section="me"><Legal doc="cookies" /></RouteShell>} />
            <Route path="/download" element={<RouteShell section="me" pageHasMain><Download /></RouteShell>} />
            {/* "Pray before you scroll": a fixed address for a phone automation to open. */}
            <Route path="/pause" element={<RouteShell section="pray"><Pause /></RouteShell>} />
            {/* Reached from Learn's Faith at work and Prayer on duty. */}
            <Route path="/field-manual" element={<RouteShell section="learn"><FieldManual /></RouteShell>} />
            <Route path="/release-notes" element={<RouteShell section="me"><ReleaseNotes /></RouteShell>} />
            <Route path="/settings" element={<RouteShell section="me"><Settings /></RouteShell>} />
            <Route path="/saints" element={<RouteShell section="learn"><Saints /></RouteShell>} />
            <Route path="/saints/:slug" element={<RouteShell section="learn"><ChurchGuide /></RouteShell>} />
            <Route path="/feasts" element={<RouteShell section="learn"><ChurchGuide /></RouteShell>} />
            <Route path="/feasts/:slug" element={<RouteShell section="learn"><ChurchGuide /></RouteShell>} />
            <Route path="/fasts/:slug" element={<RouteShell section="learn"><ChurchGuide /></RouteShell>} />
            {/* The fasts are listed with the feasts. */}
            <Route path="/fasts" element={<Navigate to="/feasts" replace />} />
            <Route path="/saint-prayers" element={<RouteShell section="learn"><ChurchGuide /></RouteShell>} />
            <Route path="/philokalia" element={<PhilokaliaRoute />} />
            <Route path="/:section" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </ChunkBoundary>
        </BrowserRouter>
      </AudioProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

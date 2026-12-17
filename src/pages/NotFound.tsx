import { useEffect } from "react";
import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/app/PageContainer";
import { SITE_ORIGIN } from "@/lib/routeMeta";
import css from "./NotFound.module.css";

// The server sends the app for any address, so this page tells search engines itself: its own title, no index, and a
// canonical link to the missing address rather than to the home page. It runs after RouteMetaSync, which would
// otherwise put the home page's title and canonical link back.
function useNotFoundMeta(pathname: string) {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    const timer = window.setTimeout(() => {
      document.title = "Page not found: Nepsis Shield";
      document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", `${SITE_ORIGIN}${pathname}`);
      document.head.querySelector('meta[property="og:url"]')?.setAttribute("content", `${SITE_ORIGIN}${pathname}`);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      robots.remove();
    };
  }, [pathname]);
}

const NotFound = () => {
  const location = useLocation();
  useNotFoundMeta(location.pathname);

  return (
    <PageContainer width="compact" className={css.page}>
      <h1 className={css.title}>Page not found</h1>
      <p className={css.text}>
        There is no page at <span className={css.path}>{location.pathname}</span>.
      </p>
      <Button asChild className={css.action}><a href="/today">Go to Today</a></Button>
    </PageContainer>
  );
};

export default NotFound;
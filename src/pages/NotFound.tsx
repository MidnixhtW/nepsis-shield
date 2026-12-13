import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/app/PageContainer";

const NotFound = () => {
  const location = useLocation();

  return (
    <PageContainer width="compact" className="py-10">
      <h1 className="font-display text-3xl">Page not found</h1>
      <p className="mt-3 text-base leading-relaxed text-foreground">
        There is no page at <span className="break-all font-mono text-sm">{location.pathname}</span>.
      </p>
      <Button asChild className="mt-6"><a href="/">Return to Today</a></Button>
    </PageContainer>
  );
};

export default NotFound;
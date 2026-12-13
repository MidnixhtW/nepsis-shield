import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/app/BrandMark";
import { PageContainer } from "@/components/app/PageContainer";
import { PremiumSurface } from "@/components/app/PremiumSurface";

const NotFound = () => {
  const location = useLocation();

  return (
    <PageContainer width="compact" className="grid place-items-center py-10">
      <PremiumSurface className="w-full max-w-lg text-center sm:p-8">
        <BrandMark detail="simple" className="mx-auto h-10 w-10 text-foreground" />
        <h1 className="mt-5 font-display text-3xl">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          That route doesn’t exist: <span className="font-mono text-foreground/80">{location.pathname}</span>
        </p>
        <div className="mt-6">
          <Button asChild><a href="/">Return to Today</a></Button>
        </div>
      </PremiumSurface>
    </PageContainer>
  );

};

export default NotFound;
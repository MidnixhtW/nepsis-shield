import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/app/PageContainer";
import css from "./NotFound.module.css";

const NotFound = () => {
  const location = useLocation();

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
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="py-5">
      <h3 className="flex items-center gap-2 font-display text-xl">
        <span aria-hidden className="text-muted-foreground">
          {icon}
        </span>
        {title}
      </h3>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  );
}

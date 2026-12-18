import { Toaster as Sonner } from "sonner";
import css from "./sonner.module.css";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      // Every theme is dark.
      theme="dark"
      // On a phone the toast sits above the bottom tabs (their height from AppShell.module.css), not over them.
      mobileOffset={{ bottom: "calc(var(--space-2) + 3rem + var(--space-1) + 1px + env(safe-area-inset-bottom) + var(--space-2))" }}
      // Sonner's own colour variables, set from the theme so the toast is not a white card on a dark page.
      style={
        {
          "--normal-bg": "hsl(var(--page))",
          "--normal-text": "hsl(var(--ink))",
          "--normal-border": "hsl(var(--rule))",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: css.toast,
          description: css.description,
          actionButton: css.actionButton,
          cancelButton: css.cancelButton,
        },
      }}
      {...props}
    />
  );
};

export { Toaster };

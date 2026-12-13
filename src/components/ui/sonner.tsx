import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";
import { LIGHT_THEMES } from "@/components/app/ThemeProvider";
import css from "./sonner.module.css";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "seasonal" } = useTheme();
  const toasterTheme: ToasterProps["theme"] = LIGHT_THEMES.includes(theme) ? "light" : "dark";

  return (
    <Sonner
      theme={toasterTheme}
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

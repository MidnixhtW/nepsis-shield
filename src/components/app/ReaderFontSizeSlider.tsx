import * as Slider from "@radix-ui/react-slider";
import css from "./ReaderFontSizeSlider.module.css";

export function ReaderFontSizeSlider({ value, onChange, label = "Bible font size" }: { value: number; onChange: (value: number) => void; label?: string }) {
  return (
    <Slider.Root value={[value]} min={14} max={22} step={1} onValueChange={([next]) => onChange(next)} className={css.root}>
      <Slider.Track className={css.track}>
        <Slider.Range className={css.range} />
      </Slider.Track>
      <Slider.Thumb aria-label={label} aria-valuetext={`${value} pixels`} className={css.thumb} />
    </Slider.Root>
  );
}

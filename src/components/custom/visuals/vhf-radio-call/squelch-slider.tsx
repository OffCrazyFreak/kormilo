import { useRef } from "react";
import { useTranslations } from "use-intl";
import VisualSlider from "@/components/custom/visuals/shared/visual-slider";
import { Label } from "@/components/ui/label";

interface ISquelchSliderProps {
	value: number;
	onChange: (value: number) => void;
}

/** The radio's squelch knob: a short label on the face and the full name for screen readers. */
export default function SquelchSlider({
	value,
	onChange,
}: ISquelchSliderProps) {
	const t = useTranslations("visuals.vhf-radio-call.radio");
	const sliderRef = useRef<HTMLSpanElement | null>(null);

	return (
		<div className="flex flex-1 items-center gap-2 text-[0.75rem]">
			<Label
				className="text-[0.75rem] font-normal"
				onClick={() =>
					sliderRef.current
						?.querySelector<HTMLElement>("[role=slider]")
						?.focus()
				}
			>
				{t("squelchShort")}
			</Label>
			<VisualSlider
				ref={sliderRef}
				aria-label={t("squelch")}
				min={0}
				max={10}
				value={value}
				onValueChange={onChange}
				className="flex-1 [--slider-accent:#ffb43c]"
			/>
		</div>
	);
}

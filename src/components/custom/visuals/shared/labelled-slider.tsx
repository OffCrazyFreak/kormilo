import { useId, useRef } from "react";
import VisualSlider from "@/components/custom/visuals/shared/visual-slider";
import { Label } from "@/components/ui/label";

interface ILabelledSliderProps {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	/** Text shown beside the label, usually the formatted value. */
	display: string;
	/** What a screen reader says as the value; defaults to `display`. */
	valueText?: string;
	onChange: (value: number) => void;
	/** Set `[--slider-accent:<colour>]` here to recolour the slider, for example on a dark panel. */
	className?: string;
}

/** A labelled slider with its value shown on the label row. */
export default function LabelledSlider({
	label,
	value,
	min,
	max,
	step = 1,
	display,
	valueText = display,
	onChange,
	className,
}: ILabelledSliderProps) {
	const labelId = useId();
	const sliderRef = useRef<HTMLSpanElement | null>(null);

	return (
		<div className={className}>
			<div className="flex justify-between gap-2 text-[0.85rem] font-medium">
				<Label
					id={labelId}
					className="text-[0.85rem]"
					onClick={() =>
						sliderRef.current
							?.querySelector<HTMLElement>("[role=slider]")
							?.focus()
					}
				>
					{label}
				</Label>
				<span className="font-mono">{display}</span>
			</div>
			<VisualSlider
				ref={sliderRef}
				aria-labelledby={labelId}
				aria-valuetext={valueText}
				value={value}
				min={min}
				max={max}
				step={step}
				onValueChange={onChange}
			/>
		</div>
	);
}

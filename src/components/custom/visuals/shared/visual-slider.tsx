import type * as React from "react";
import { useEffect, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface IVisualSliderProps
	extends Omit<
		React.ComponentProps<typeof Slider>,
		| "value"
		| "defaultValue"
		| "onValueChange"
		| "aria-label"
		| "aria-labelledby"
	> {
	value: number;
	onValueChange: (value: number) => void;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-valuetext"?: string;
}

function setOrRemove(
	element: Element | null | undefined,
	name: string,
	value: string | undefined,
) {
	if (value) {
		element?.setAttribute(name, value);
	} else {
		element?.removeAttribute(name);
	}
}

/**
 * The shadcn slider for one number, with a 44 px thumb and the colour of `--slider-accent` (default: the primary colour; set `[--slider-accent:#ffb43c]` on a dark panel).
 * A touch that starts off the thumb is ignored and vertical panning stays on, so a swipe over the track scrolls the page instead of changing the value.
 */
export default function VisualSlider({
	value,
	onValueChange,
	className,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledby,
	"aria-valuetext": ariaValuetext,
	ref: forwardedRef,
	...props
}: IVisualSliderProps) {
	const ref = useRef<HTMLSpanElement | null>(null);

	// The shadcn slider cannot name its thumb, and the thumb is the element with role="slider".
	useEffect(() => {
		const thumb = ref.current?.querySelector("[role=slider]");

		setOrRemove(thumb, "aria-label", ariaLabel);
		setOrRemove(thumb, "aria-labelledby", ariaLabelledby);
		setOrRemove(thumb, "aria-valuetext", ariaValuetext);
	}, [ariaLabel, ariaLabelledby, ariaValuetext]);

	return (
		<Slider
			ref={(node) => {
				ref.current = node;

				if (typeof forwardedRef === "function") {
					forwardedRef(node);
				} else if (forwardedRef) {
					forwardedRef.current = node;
				}
			}}
			value={[value]}
			onValueChange={([next]) => onValueChange(next ?? value)}
			onPointerDownCapture={(event) => {
				const onThumb = (event.target as HTMLElement).closest(
					"[data-slot=slider-thumb]",
				);

				if (event.pointerType === "touch" && !onThumb) {
					event.stopPropagation();
				}
			}}
			className={cn(
				"min-h-11 touch-pan-y",
				"[&_[data-slot=slider-track]]:bg-current/20",
				"[&_[data-slot=slider-range]]:bg-(--slider-accent,var(--primary))",
				"[&_[data-slot=slider-thumb]]:relative [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:touch-none [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-(--slider-accent,var(--primary)) [&_[data-slot=slider-thumb]]:bg-background",
				"[&_[data-slot=slider-thumb]]:after:absolute [&_[data-slot=slider-thumb]]:after:-inset-3.5 [&_[data-slot=slider-thumb]]:after:content-['']",
				className,
			)}
			{...props}
		/>
	);
}

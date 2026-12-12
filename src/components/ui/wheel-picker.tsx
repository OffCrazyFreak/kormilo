import "@ncdai/react-wheel-picker/style.css";

import * as WheelPickerPrimitive from "@ncdai/react-wheel-picker";
import {
	type ComponentProps,
	type KeyboardEvent,
	useEffect,
	useRef,
} from "react";

import { cn } from "@/lib/utils";

type WheelPickerValue = WheelPickerPrimitive.WheelPickerValue;

type WheelPickerOption<T extends WheelPickerValue = string> =
	WheelPickerPrimitive.WheelPickerOption<T>;

type WheelPickerClassNames = WheelPickerPrimitive.WheelPickerClassNames;

function WheelPickerWrapper({
	className,
	...props
}: ComponentProps<typeof WheelPickerPrimitive.WheelPickerWrapper>) {
	return (
		<WheelPickerPrimitive.WheelPickerWrapper
			className={cn(
				"w-56 rounded-lg border border-border bg-card px-1 shadow-xs",
				"*:data-rwp:first:*:data-rwp-highlight-wrapper:rounded-s-md",
				"*:data-rwp:last:*:data-rwp-highlight-wrapper:rounded-e-md",
				className,
			)}
			{...props}
		/>
	);
}

type WheelPickerProps<T extends WheelPickerValue> =
	WheelPickerPrimitive.WheelPickerProps<T> & {
		/** The accessible name; the package gives its focusable element no role or name. */
		label: string;
		/** Blocks the keyboard too; the caller blocks the pointer. */
		disabled?: boolean;
	};

// Keys this component sent itself, so its own handler lets them through.
const SENT_KEYS = new WeakSet<Event>();

const NAVIGATION_KEYS = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
]);

// The keys the package acts on: navigation and type-ahead characters. Escape, F5 and Ctrl or Meta combinations are not among them.
function actsOnKey(event: KeyboardEvent): boolean {
	if (NAVIGATION_KEYS.has(event.key)) {
		return true;
	}

	return (
		event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
	);
}

const OPPOSITE_KEY: Record<string, string | undefined> = {
	ArrowUp: "ArrowDown",
	ArrowDown: "ArrowUp",
};

function WheelPicker<T extends WheelPickerValue = string>({
	classNames,
	label,
	disabled = false,
	...props
}: WheelPickerProps<T>) {
	const boxRef = useRef<HTMLDivElement>(null);
	const index = props.options.findIndex(
		(option) => option.value === props.value,
	);
	const valueText = String(props.options[index]?.label ?? props.value ?? "");

	// The package has no ARIA props, so its focusable element (`data-rwp`, the hook its own stylesheet uses) becomes a spinbutton whose children are presentational.
	useEffect(() => {
		const node = boxRef.current?.querySelector("[data-rwp]");

		node?.setAttribute("role", "spinbutton");
		node?.setAttribute("aria-label", label);
		node?.setAttribute("aria-valuemin", "0");
		node?.setAttribute("aria-valuemax", String(props.options.length - 1));
		node?.setAttribute("aria-valuenow", String(Math.max(index, 0)));
		node?.setAttribute("aria-valuetext", valueText);
		node?.setAttribute("aria-disabled", String(disabled));

		// The lists repeat the options for the eye; the spinbutton already says the value.
		node
			?.querySelectorAll("[data-rwp-options], [data-rwp-highlight-list]")
			.forEach((list) => {
				list.setAttribute("aria-hidden", "true");
			});
	}, [label, props.options.length, index, valueText, disabled]);

	// A spinbutton grows with ArrowUp, while the package moves the wheel to the item above, so the two vertical keys are swapped.
	function handleKeyDownCapture(event: KeyboardEvent<HTMLDivElement>) {
		if (SENT_KEYS.has(event.nativeEvent)) {
			return;
		}

		if (disabled && actsOnKey(event)) {
			event.preventDefault();
			event.stopPropagation();

			return;
		}

		const opposite = OPPOSITE_KEY[event.key];

		if (!opposite) {
			return;
		}

		event.preventDefault();
		event.stopPropagation();

		const sent = new KeyboardEvent("keydown", {
			key: opposite,
			bubbles: true,
			cancelable: true,
		});

		SENT_KEYS.add(sent);
		event.target.dispatchEvent(sent);
	}

	return (
		<div
			ref={boxRef}
			className="contents"
			onKeyDownCapture={handleKeyDownCapture}
		>
			<WheelPickerPrimitive.WheelPicker
				classNames={{
					optionItem: cn(
						"text-muted-foreground data-disabled:opacity-40",
						classNames?.optionItem,
					),
					highlightWrapper: cn(
						"bg-accent text-accent-foreground",
						"data-rwp-focused:inset-ring-2 data-rwp-focused:inset-ring-ring/60",
						classNames?.highlightWrapper,
					),
					highlightItem: cn(
						"data-disabled:opacity-40",
						classNames?.highlightItem,
					),
				}}
				{...props}
			/>
		</div>
	);
}

export { WheelPicker, WheelPickerWrapper };
export type { WheelPickerClassNames, WheelPickerOption };

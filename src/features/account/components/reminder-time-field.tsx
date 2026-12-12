import { useEffect, useRef, useState } from "react";
import { useTranslations } from "use-intl";
import { WheelPicker, WheelPickerWrapper } from "@/components/ui/wheel-picker";
import { cn } from "@/lib/utils";

interface IReminderTimeFieldProps {
	timeOfDay: string;
	timeZone: string;
	disabled: boolean;
	onChange: (timeOfDay: string) => Promise<void>;
	// Called when the field goes away, so a change still waiting is dropped.
	onCancel: () => void;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));

// The job runs every quarter hour, so these are the only times it can honour.
const MINUTES = ["00", "15", "30", "45"];

// The wheel reports every tick of a scroll; the time is saved once it has rested this long.
const SETTLE_MS = 600;

function pad(value: number): string {
	return String(value).padStart(2, "0");
}

function toOptions(values: string[]) {
	return values.map((value) => ({ label: value, value }));
}

const HOUR_OPTIONS = toOptions(HOURS);

const MINUTE_OPTIONS = toOptions(MINUTES);

export default function ReminderTimeField({
	timeOfDay,
	timeZone,
	disabled,
	onChange,
	onCancel,
}: IReminderTimeFieldProps) {
	const t = useTranslations("account.reminders");
	// What the wheels show until the save of that time has finished; null shows the saved time, which also corrects a value that was not saved.
	const [draft, setDraft] = useState<string | null>(null);
	const wanted = useRef<string | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const [hours = "00", minutes = "00"] = (draft ?? timeOfDay).split(":");

	// The reminder may be switched off or the exam marked passed while a change waits, and nothing must be saved then.
	useEffect(() => {
		return () => {
			if (timer.current) {
				clearTimeout(timer.current);
			}

			onCancel();
		};
	}, [onCancel]);

	function handleChange(next: string) {
		wanted.current = next;
		setDraft(next);

		if (timer.current) {
			clearTimeout(timer.current);
		}

		timer.current = setTimeout(() => void settle(next), SETTLE_MS);
	}

	async function settle(next: string) {
		await onChange(next);

		// A newer change keeps its own draft; only the last one hands the wheels back to the saved time.
		if (wanted.current === next) {
			wanted.current = null;
			setDraft(null);
		}
	}

	return (
		<fieldset className="min-w-0">
			<legend className="text-[0.95rem] leading-6 font-semibold">
				{t("timeLabel")}
			</legend>

			<WheelPickerWrapper
				className={cn(
					"mt-2 w-full",
					disabled && "pointer-events-none opacity-60",
				)}
			>
				<WheelPicker
					label={t("hoursLabel")}
					options={HOUR_OPTIONS}
					value={hours}
					disabled={disabled}
					onValueChange={(value) => handleChange(`${value}:${minutes}`)}
					infinite
					visibleCount={12}
					optionItemHeight={40}
				/>
				<WheelPicker
					label={t("minutesLabel")}
					options={MINUTE_OPTIONS}
					value={minutes}
					disabled={disabled}
					onValueChange={(value) => handleChange(`${hours}:${value}`)}
					infinite
					visibleCount={12}
					optionItemHeight={40}
				/>
			</WheelPickerWrapper>

			<p className="mt-2 text-[0.85rem] text-muted-foreground">
				{t("timeZone", { zone: timeZone })}
			</p>
		</fieldset>
	);
}

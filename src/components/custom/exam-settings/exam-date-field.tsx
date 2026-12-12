import { CalendarDays, X } from "lucide-react";
import { useId, useState } from "react";
import { de, enGB, hr, it } from "react-day-picker/locale";
import { useTranslations } from "use-intl";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { formatStudyDay } from "@/lib/dates/format-day";
import type { Locale } from "@/lib/i18n/locales";
import useAppLocale from "@/lib/i18n/use-app-locale";
import { setExamDate } from "@/lib/progress/progress-actions";
import useProgress from "@/lib/progress/use-progress";

interface IExamDateFieldProps {
	className?: string;
}

const CALENDAR_LOCALES = { hr, en: enGB, de, it } satisfies Record<
	Locale,
	unknown
>;

// The progress stores the day as YYYY-MM-DD; the calendar works with local dates.
function parseDay(day: string): Date {
	const [year = 0, month = 1, dayOfMonth = 1] = day.split("-").map(Number);

	return new Date(year, month - 1, dayOfMonth);
}

function toDay(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const dayOfMonth = String(date.getDate()).padStart(2, "0");

	return `${date.getFullYear()}-${month}-${dayOfMonth}`;
}

/** The optional exam date, which only drives the countdown on the home page. */
export default function ExamDateField({ className }: IExamDateFieldProps) {
	const { progress, update } = useProgress();
	const locale = useAppLocale();
	const t = useTranslations("examSettings.examDate");
	const [open, setOpen] = useState(false);
	const id = useId();
	const hintId = `${id}-hint`;
	const day = progress.examDate;

	function saveDay(next: string | null) {
		update((current) => setExamDate(current, next));
		setOpen(false);
	}

	return (
		<div className={className}>
			<Label
				htmlFor={id}
				className="block text-[0.95rem] leading-6 font-semibold"
			>
				{t("label")}
			</Label>
			<p id={hintId} className="text-[0.85rem] text-muted-foreground">
				{t("hint")}
			</p>

			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<Button
						id={id}
						type="button"
						variant="outline"
						aria-describedby={hintId}
						className="mt-2 h-12 w-full justify-start rounded-xl border-2 border-border bg-card px-3 text-[1rem] font-normal shadow-none hover:bg-card dark:bg-card dark:hover:bg-card"
					>
						<CalendarDays className="size-4" aria-hidden="true" />
						{day ? (
							formatStudyDay(day, locale)
						) : (
							<span className="text-muted-foreground">{t("placeholder")}</span>
						)}
					</Button>
				</PopoverTrigger>

				<PopoverContent className="w-auto p-0" align="start">
					<Calendar
						mode="single"
						required
						weekStartsOn={1}
						locale={CALENDAR_LOCALES[locale]}
						selected={day ? parseDay(day) : undefined}
						defaultMonth={day ? parseDay(day) : undefined}
						onSelect={(date) => saveDay(toDay(date))}
					/>

					{day && (
						<div className="border-t border-border p-2">
							<Button
								type="button"
								variant="ghost"
								onClick={() => saveDay(null)}
								className="h-10 w-full rounded-lg"
							>
								<X className="size-4" aria-hidden="true" />
								{t("clear")}
							</Button>
						</div>
					)}
				</PopoverContent>
			</Popover>
		</div>
	);
}

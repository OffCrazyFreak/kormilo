import { Check } from "lucide-react";
import { useTranslations } from "use-intl";
import ExamDateField from "@/components/custom/exam-settings/exam-date-field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ExamLevel } from "@/content/course-types";
import { setTargetLevel } from "@/lib/progress/progress-actions";
import useProgress from "@/lib/progress/use-progress";
import { cn } from "@/lib/utils";

interface ILevelFormProps {
	className?: string;
}

const LEVEL_CHOICES: ExamLevel[] = ["A", "B"];

/** The A or B choice and the exam date, saved to the progress store as they change. */
export default function LevelForm({ className }: ILevelFormProps) {
	const { progress, update } = useProgress();
	const t = useTranslations("appShell");

	function handleLevelChange(value: string) {
		const choice = LEVEL_CHOICES.find((level) => level === value);

		if (choice) {
			update((current) => setTargetLevel(current, choice));
		}
	}

	return (
		<div className={className}>
			<fieldset className="space-y-3">
				<legend className="sr-only">{t("levelForm.category")}</legend>

				<RadioGroup
					aria-label={t("levelForm.category")}
					value={progress.targetLevel ?? ""}
					onValueChange={handleLevelChange}
					className="gap-3"
				>
					{LEVEL_CHOICES.map((level) => {
						const chosen = progress.targetLevel === level;

						return (
							<label
								key={level}
								className={cn(
									"flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 bg-card p-4 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/60",
									chosen
										? "border-primary bg-tint dark:bg-accent"
										: "border-border",
								)}
							>
								<RadioGroupItem value={level} className="sr-only" />

								<span
									aria-hidden="true"
									className={cn(
										"grid size-9 shrink-0 place-items-center rounded-full border-2 font-mono font-semibold",
										chosen
											? "border-primary bg-primary text-primary-foreground"
											: "border-ink/25 text-ocean dark:text-[#4cc2ff] dark:border-white/20",
									)}
								>
									{chosen ? <Check className="size-4" /> : level}
								</span>

								<span className="min-w-0">
									<span className="flex flex-wrap items-center gap-2 font-semibold">
										{t("categoryName", { level })}
										{level === "B" && (
											<span className="rounded-full bg-[#ffb43c]/25 px-2 py-0.5 font-mono text-[0.68rem] tracking-wider text-[#8a5200] dark:text-[#ffd48a]">
												{t("levelForm.recommended")}
											</span>
										)}
									</span>
									<span className="mt-1 block text-[0.9rem] leading-snug text-muted-foreground">
										{t(`levelForm.detail.${level}`)}
									</span>
								</span>
							</label>
						);
					})}
				</RadioGroup>
			</fieldset>

			<ExamDateField className="mt-4" />
		</div>
	);
}

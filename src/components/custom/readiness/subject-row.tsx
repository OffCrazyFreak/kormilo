import { useTranslations } from "use-intl";
import type { ReadinessSubjectId } from "@/content/voditelj-brodice/subjects";
import useCourse from "@/lib/content/course-context";
import {
	type ISubjectReadiness,
	MIN_ANSWERS,
	READY_ACCURACY,
} from "@/lib/progress/readiness";
import { cn } from "@/lib/utils";

interface ISubjectRowProps {
	subject: ISubjectReadiness;
	weakest: boolean;
}

export default function SubjectRow({ subject, weakest }: ISubjectRowProps) {
	const course = useCourse();
	const subjectLabel = (id: string) =>
		course.subjectLabels[id as ReadinessSubjectId] ?? id;

	const t = useTranslations("readiness");
	// A subject that is already ready is never the one to work on.
	const flagged = weakest && subject.label !== "spreman";
	const measured =
		subject.label !== "premalo-podataka" && subject.accuracy !== null;

	return (
		<li
			className={cn(
				"rounded-xl px-3 py-2.5",
				flagged && "bg-[#fff6e6] ring-1 ring-[#ffb43c]/60 dark:bg-[#3a2a0c]",
			)}
		>
			<div className="flex items-baseline justify-between gap-3 text-[0.92rem]">
				<span className="min-w-0 font-semibold leading-snug">
					{subjectLabel(subject.id)}
				</span>
				<span className="shrink-0 text-[0.82rem] text-muted-foreground">
					{measured
						? t("accuracy", {
								percent: Math.round((subject.accuracy ?? 0) * 100),
							})
						: `${subject.answered}/${MIN_ANSWERS}`}
				</span>
			</div>

			<div className="relative mt-2 h-2 rounded-full bg-tint dark:bg-accent">
				{measured && (
					<div
						className="motion-bar-grow h-full rounded-full bg-[#0a63b0] dark:bg-[#4cc2ff]"
						style={{ width: `${(subject.accuracy ?? 0) * 100}%` }}
					/>
				)}
				<span
					aria-hidden="true"
					title={t("target")}
					className="absolute -top-1 h-4 w-0.5 rounded-full bg-brand/50 dark:bg-white/50"
					style={{ left: `${READY_ACCURACY * 100}%` }}
				/>
			</div>

			<p className="mt-2 text-[0.8rem] text-muted-foreground">
				{flagged && (
					<span className="font-semibold text-[#a35f00] dark:text-[#ffd48a]">
						{t(
							subject.label === "premalo-podataka" ? "startHere" : "weakest",
						)}{" "}
					</span>
				)}
				{t(`label.${subject.label}`)}
			</p>
		</li>
	);
}

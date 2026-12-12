import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import type { ExamSubjectId } from "@/content/types";

interface IExamPlanCardProps {
	/** Whole days until the exam, 0 on the day itself. */
	daysLeft: number;
	dueQuestions: number;
	dueCards: number;
	/** The exam subject to work on next (see `IReadiness.weakest`), when there is one. */
	weakestSubject?: ExamSubjectId;
	/** True when that subject has too few answers, so it is a place to start, not a weak spot. */
	startHere?: boolean;
}

const ROW_CLASS =
	"flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 text-[0.95rem] font-semibold text-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/60";

/** The last week before the exam: a short list of what is worth doing, instead of the next unread lesson. */
export default function ExamPlanCard({
	daysLeft,
	dueQuestions,
	dueCards,
	weakestSubject,
	startHere = false,
}: IExamPlanCardProps) {
	const t = useTranslations("home.plan");

	return (
		<section className="rounded-[1rem] border border-border bg-card p-4">
			<p className="font-mono text-[0.74rem] tracking-[0.2em] text-ocean dark:text-[#4cc2ff]">
				{t("eyebrow")}
			</p>
			<h2 className="mt-2 font-serif text-2xl leading-tight">
				{t("title", { days: daysLeft })}
			</h2>
			<p className="mt-1 text-[0.92rem] text-muted-foreground">
				{daysLeft <= 1 ? t("restHint") : t("lastDaysHint")}
			</p>

			<ul className="mt-3 list-none space-y-1 p-0">
				{dueQuestions > 0 && (
					<li>
						<Link
							to="/vjezba/serija"
							search={{ mode: "ponavljanje", length: 10 }}
							className={ROW_CLASS}
						>
							<span>{t("reviewDue", { count: dueQuestions })}</span>
							<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
						</Link>
					</li>
				)}

				<li>
					<Link
						to="/vjezba/serija"
						search={{
							mode: "mjesovito",
							subject: weakestSubject,
							length: 10,
						}}
						className={ROW_CLASS}
					>
						<span>
							{weakestSubject
								? t(startHere ? "firstSubject" : "weakestSubject")
								: t("warmUp")}
						</span>
						<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
					</Link>
				</li>

				<li>
					<Link to="/ispit" className={ROW_CLASS}>
						<span>{t("mockExam")}</span>
						<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
					</Link>
				</li>

				<li>
					<Link to="/vjezba/usmeno" className={ROW_CLASS}>
						<span>
							{dueCards > 0
								? t("oralCardsDue", { count: dueCards })
								: t("oralCards")}
						</span>
						<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
					</Link>
				</li>
			</ul>
		</section>
	);
}

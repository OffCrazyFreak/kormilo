import { Link } from "@tanstack/react-router";
import { useTranslations } from "use-intl";
import ContinueCard from "@/components/custom/content/continue-card";
import type { ExamLevel } from "@/content/course-types";
import { isExamSubjectId } from "@/content/voditelj-brodice/subjects";
import ExamDateChip from "@/features/home/components/exam-date-chip";
import ExamPlanCard from "@/features/home/components/exam-plan-card";
import OfficeNotesCard from "@/features/home/components/office-notes-card";
import ReadinessCard from "@/features/home/components/readiness-card";
import TodayCard from "@/features/home/components/today-card";
import WeakAreasCard, {
	type IWeakArea,
} from "@/features/home/components/weak-areas-card";
import useCourse from "@/lib/content/course-context";
import { getArea, getExamOffice } from "@/lib/content/course-selectors";
import { areaGroups, subjectGroups } from "@/lib/content/question-groups";
import { daysBetween, toStudyDay } from "@/lib/dates/study-day";
import { ALL_DECKS, deckCards, deckStats } from "@/lib/practice/flashcard-deck";
import { modeQuestionIds } from "@/lib/practice/practice-pool";
import { measuredAttempts, weakGroups } from "@/lib/progress/accuracy";
import { continueTarget } from "@/lib/progress/continue-target";
import { todayActivity } from "@/lib/progress/daily-goal";
import { isFirstAidExempt } from "@/lib/progress/progress-actions";
import type { IProgressState } from "@/lib/progress/progress-schema";
import { readiness } from "@/lib/progress/readiness";
import { streak } from "@/lib/progress/streak";

interface IHomeDashboardProps {
	progress: IProgressState;
	level: ExamLevel;
}

export default function HomeDashboard({
	progress,
	level,
}: IHomeDashboardProps) {
	const course = useCourse();

	const t = useTranslations("home");
	const today = toStudyDay(new Date());
	const target = continueTarget(course, progress, level);
	const daysLeft = progress.examDate
		? daysBetween(today, progress.examDate)
		: null;
	const office = getExamOffice(course, progress.examOffice);
	const officeCard =
		office && office.notes.length > 0 ? (
			<OfficeNotesCard office={office} />
		) : null;
	const passed = progress.passedAt !== null;
	const inLastWeek =
		!passed && daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
	const readinessNow = readiness(
		subjectGroups(course, level, {
			firstAidExempt: isFirstAidExempt(progress, level),
		}),
		progress.attempts,
	);

	const weakAreas = weakGroups(
		areaGroups(course, level, {
			firstAidExempt: isFirstAidExempt(progress, level),
		}),
		measuredAttempts(progress.attempts),
	).flatMap<IWeakArea>((group) => {
		const area = getArea(course, group.id as IWeakArea["area"]["slug"]);

		return area
			? [{ area, accuracy: group.accuracy, answered: group.answered }]
			: [];
	});

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="font-serif text-3xl leading-tight">{t("title")}</h1>
				{(progress.examDate || passed) && (
					<ExamDateChip
						examDate={progress.examDate}
						today={today}
						passed={passed}
					/>
				)}
			</div>

			<div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-start">
				<div className="motion-stagger flex flex-col gap-4">
					{inLastWeek && (
						<ExamPlanCard
							daysLeft={daysLeft}
							dueQuestions={
								modeQuestionIds(
									course,
									{ mode: "ponavljanje", level },
									{ progress, today },
								).length
							}
							dueCards={
								deckStats(
									deckCards(course, level, ALL_DECKS),
									progress.cardBoxes,
									today,
								).due
							}
							weakestSubject={
								readinessNow.weakest && isExamSubjectId(readinessNow.weakest.id)
									? readinessNow.weakest.id
									: undefined
							}
							startHere={readinessNow.weakest?.label === "premalo-podataka"}
						/>
					)}

					{target ? (
						<ContinueCard
							lesson={target.lesson}
							area={getArea(course, target.lesson.area)}
							percent={target.percent}
						/>
					) : (
						<section className="rounded-[1rem] bg-brand dark:ring-1 dark:ring-white/15 p-4 text-[#eaf3ff]">
							<p className="font-mono text-[0.74rem] tracking-[0.2em] text-[#ffb43c]">
								{t("allLessonsDone.eyebrow")}
							</p>
							<p className="mt-2 font-serif text-2xl text-white">
								{t("allLessonsDone.title")}
							</p>
							<Link
								to="/vjezba"
								className="mt-4 inline-flex min-h-11 items-center font-semibold text-white hover:text-white"
							>
								{t("allLessonsDone.link")}
							</Link>
						</section>
					)}

					<TodayCard
						today={todayActivity(progress, today)}
						streak={passed ? null : streak(progress.studyDays, today)}
					/>

					{officeCard && <div className="max-lg:hidden">{officeCard}</div>}
				</div>

				<div className="motion-stagger space-y-4">
					<ReadinessCard readiness={readinessNow} />
					<WeakAreasCard areas={weakAreas} />
				</div>

				{/* Phones show the card last; it is rendered twice so tab order matches the visual order. */}
				{officeCard && <div className="lg:hidden">{officeCard}</div>}
			</div>
		</>
	);
}

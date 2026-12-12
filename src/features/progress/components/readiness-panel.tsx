import { Link } from "@tanstack/react-router";
import { useTranslations } from "use-intl";
import ReadinessExplainer from "@/components/custom/readiness/readiness-explainer";
import SubjectRow from "@/components/custom/readiness/subject-row";
import { Button } from "@/components/ui/button";
import {
	isExamSubjectId,
	type ReadinessSubjectId,
} from "@/content/voditelj-brodice/subjects";
import useCourse from "@/lib/content/course-context";
import type { IReadiness } from "@/lib/progress/readiness";

interface IReadinessPanelProps {
	readiness: IReadiness;
}

export default function ReadinessPanel({ readiness }: IReadinessPanelProps) {
	const course = useCourse();
	const t = useTranslations("progress.readiness");
	const labelText = useTranslations("readiness.label");
	const weakest = readiness.weakest;
	const showWeakest = readiness.subjects.length > 1 && weakest !== null;
	const startHere = weakest?.label === "premalo-podataka";

	return (
		<section
			aria-labelledby="readiness-title"
			className="rounded-[1rem] bg-brand p-4 text-[#eaf3ff] dark:ring-1 dark:ring-white/15"
		>
			<h2 id="readiness-title" className="font-serif text-xl text-white">
				{t("title")}
			</h2>

			<p className="mt-3 font-serif text-[2rem] leading-tight text-white">
				{labelText(readiness.overall)}
			</p>

			{showWeakest && weakest && (
				<p className="mt-1 text-[0.95rem]">
					{t.rich(startHere ? "startHere" : "weakest", {
						subject:
							course.subjectLabels[weakest.id as ReadinessSubjectId] ??
							weakest.id,
						accent: (chunks) => (
							<span className="font-semibold text-[#ffb43c]">{chunks}</span>
						),
					})}
				</p>
			)}

			<ul className="mt-4 space-y-1 rounded-[0.8rem] bg-card p-2 text-card-foreground">
				{readiness.subjects.map((subject) => (
					<SubjectRow
						key={subject.id}
						subject={subject}
						weakest={showWeakest && subject.id === weakest?.id}
					/>
				))}
			</ul>

			<ReadinessExplainer className="mt-3 [&_p]:text-[#eaf3ff]/80 [&_summary]:text-[#00aef3]" />

			{weakest && (
				<Button
					asChild
					variant="secondary"
					className="mt-3 h-12 w-full rounded-full font-semibold dark:bg-[#00aef3] dark:text-[#04142e] dark:hover:bg-[#4cc2ff]"
				>
					<Link
						to="/vjezba/serija"
						search={{
							mode: "mjesovito",
							subject: isExamSubjectId(weakest.id) ? weakest.id : undefined,
							length: 10,
						}}
					>
						{t(startHere ? "practiseFirst" : "practiseWeakest")}
					</Link>
				</Button>
			)}
		</section>
	);
}

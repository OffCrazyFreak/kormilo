import { Link } from "@tanstack/react-router";
import { useTranslations } from "use-intl";
import ReadinessExplainer from "@/components/custom/readiness/readiness-explainer";
import SubjectRow from "@/components/custom/readiness/subject-row";
import { Button } from "@/components/ui/button";
import { isExamSubjectId } from "@/content/voditelj-brodice/subjects";
import type { IReadiness } from "@/lib/progress/readiness";

interface IReadinessCardProps {
	readiness: IReadiness;
}

export default function ReadinessCard({ readiness }: IReadinessCardProps) {
	const t = useTranslations("home.readiness");
	const labelText = useTranslations("readiness.label");
	const showWeakest =
		readiness.subjects.length > 1 && readiness.weakest !== null;

	const weakest = readiness.weakest;
	const startHere = weakest?.label === "premalo-podataka";

	return (
		<section
			aria-labelledby="readiness-title"
			className="rounded-[0.9rem] border border-border bg-card p-4"
		>
			<h2 id="readiness-title" className="font-serif text-xl">
				{t("title")}
			</h2>

			<p className="mt-1 text-[0.95rem]">
				<span className="text-muted-foreground">{`${t("overall")} `}</span>
				<span className="font-semibold">{labelText(readiness.overall)}</span>
			</p>

			<ul className="mt-3 space-y-1">
				{readiness.subjects.map((subject) => (
					<SubjectRow
						key={subject.id}
						subject={subject}
						weakest={showWeakest && subject.id === readiness.weakest?.id}
					/>
				))}
			</ul>

			<ReadinessExplainer className="mt-3" />

			{weakest && (
				<Button
					asChild
					variant="outline"
					className="mt-3 h-11 w-full rounded-full font-semibold"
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

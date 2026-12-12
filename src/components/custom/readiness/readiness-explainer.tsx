import { useTranslations } from "use-intl";
import { MIN_ANSWERS } from "@/lib/progress/readiness";
import { cn } from "@/lib/utils";

interface IReadinessExplainerProps {
	className?: string;
}

/** The "Kako računamo?" fold shared by every readiness view, so the rule reads the same everywhere. */
export default function ReadinessExplainer({
	className,
}: IReadinessExplainerProps) {
	const t = useTranslations("readiness.explainer");

	return (
		<details className={cn("text-[0.88rem]", className)}>
			<summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-ocean dark:text-[#4cc2ff]">
				{t("title")}
			</summary>
			<p className="leading-relaxed text-muted-foreground">
				{t("text", { min: MIN_ANSWERS })}
			</p>
		</details>
	);
}

import { useTranslations } from "use-intl";
import SwitchRow from "@/components/custom/form/switch-row";
import { setPassed } from "@/lib/progress/progress-actions";
import useProgress from "@/lib/progress/use-progress";

interface IExamPassedSwitchProps {
	className?: string;
}

/** Marks the exam as passed, which ends the countdown, the study day tracking and the reminders. */
export default function ExamPassedSwitch({
	className,
}: IExamPassedSwitchProps) {
	const { progress, update } = useProgress();
	const t = useTranslations("examSettings.passed");

	return (
		<div className={className}>
			<SwitchRow
				title={t("title")}
				description={t("description")}
				checked={progress.passedAt !== null}
				onCheckedChange={(passed) =>
					update((current) => setPassed(current, passed, Date.now()))
				}
			/>
		</div>
	);
}

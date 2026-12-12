import { useState } from "react";
import { useTranslations } from "use-intl";
import {
	formatClock,
	type IRuleExample,
	MINUTES_AFTER,
	MINUTES_BEFORE,
} from "@/components/custom/visuals/bearing-fix/rule-examples";
import RuleFigure from "@/components/custom/visuals/bearing-fix/rule-figure";
import {
	OFFSET,
	POINT_A,
} from "@/components/custom/visuals/bearing-fix/rule-layout";
import RuleSteps from "@/components/custom/visuals/bearing-fix/rule-steps";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";

interface IRuleModeProps {
	example: IRuleExample;
}

/** The learner moves the boat along its course and records the 45 and 90 degree readings. */
export default function RuleMode({ example }: IRuleModeProps) {
	const t = useTranslations("visuals.bearing-fix.rule");
	const [minute, setMinute] = useState(-MINUTES_BEFORE);
	const max = example.runMinutes + MINUTES_AFTER;

	function moveTo(x: number) {
		const next = Math.round(((x - POINT_A) / OFFSET) * example.runMinutes);

		setMinute(Math.min(max, Math.max(-MINUTES_BEFORE, next)));
	}

	return (
		<div className="grid gap-4 md:grid-cols-2 md:items-start">
			<div className="space-y-2">
				<RuleFigure
					example={example}
					minute={minute}
					showDistances
					onDragX={moveTo}
				/>
				<LabelledSlider
					label={t("moveBoat")}
					value={minute}
					min={-MINUTES_BEFORE}
					max={max}
					display={formatClock(example.startMinutes + minute)}
					onChange={setMinute}
				/>
			</div>

			<RuleSteps example={example} minute={minute} />
		</div>
	);
}

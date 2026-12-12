import { useState } from "react";
import { useTranslations } from "use-intl";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import OptionButtons from "@/components/custom/visuals/shared/option-buttons";
import StatusBox from "@/components/custom/visuals/shared/status-box";
import {
	readBoolean,
	readNumber,
	readOption,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";
import SogFigure from "@/components/custom/visuals/speed-over-ground/sog-figure";
import {
	CURRENT_RANGE,
	CURRENT_SIDES,
	type CurrentSide,
	computeSpeeds,
	LOG_RANGE,
} from "@/components/custom/visuals/speed-over-ground/sog-math";
import {
	figureLabel,
	summaryLine,
} from "@/components/custom/visuals/speed-over-ground/sog-summary";
import { useFormatKnots } from "@/components/custom/visuals/speed-over-ground/use-format-knots";

interface ISpeedOverGroundProps {
	current?: CurrentSide;
	/** Speed through water the log shows, in knots. */
	speed?: number;
	currentSpeed?: number;
	/** Question media: the boat, the log and the current, with no GPS arrow or result. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): ISpeedOverGroundProps {
	return {
		current: readOption(props, "current", CURRENT_SIDES),
		speed: readNumber(props, "speed", LOG_RANGE),
		currentSpeed: readNumber(props, "currentSpeed", CURRENT_RANGE),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function SpeedOverGround({
	current,
	speed,
	currentSpeed,
	hideAnswer = false,
}: ISpeedOverGroundProps) {
	const t = useTranslations("visuals.speed-over-ground");
	const formatKnots = useFormatKnots();
	const [side, setSide] = useState<CurrentSide>(current ?? "pramac");
	const [log, setLog] = useState(speed ?? 6);
	const [drift, setDrift] = useState(currentSpeed ?? 2);
	const speeds = computeSpeeds(log, drift, side);
	const readings = { log, currentSpeed: drift, side };

	if (hideAnswer) {
		return (
			<SogFigure
				speeds={speeds}
				side={side}
				hideGround
				label={figureLabel(t, formatKnots, readings, undefined)}
			/>
		);
	}

	return (
		<div className="space-y-4">
			<OptionButtons
				label={t("currentFrom")}
				options={CURRENT_SIDES.map((id) => ({
					value: id,
					label: t(`sides.${id}`),
				}))}
				value={side}
				onChange={setSide}
			/>

			<div className="grid gap-4 md:grid-cols-2 md:items-center">
				<SogFigure
					speeds={speeds}
					side={side}
					hideGround={false}
					label={figureLabel(t, formatKnots, readings, speeds)}
				/>

				<div className="space-y-3">
					<LabelledSlider
						label={t("logSlider")}
						value={log}
						{...LOG_RANGE}
						display={formatKnots(log)}
						onChange={setLog}
					/>
					<LabelledSlider
						label={t("currentSlider")}
						value={drift}
						{...CURRENT_RANGE}
						display={formatKnots(drift)}
						onChange={setDrift}
					/>

					<StatusBox className="text-[0.9rem] leading-relaxed">
						<p className="font-semibold">
							{summaryLine(t, formatKnots, readings, speeds)}
						</p>
						{side !== "bok" && (
							<p className="mt-1 text-ink/70">{t("logNote")}</p>
						)}
					</StatusBox>
				</div>
			</div>
		</div>
	);
}

import { useState } from "react";
import { useTranslations } from "use-intl";
import {
	DEFAULT_LENGTH,
	LENGTH_RANGE,
	lengthClass,
	minDistance,
	SPEED_LIMIT_KN,
	SPEED_ZONE_M,
} from "@/components/custom/visuals/coast-distance/coast-rules";
import CoastScene from "@/components/custom/visuals/coast-distance/coast-scene";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import StatusBox from "@/components/custom/visuals/shared/status-box";
import {
	readBoolean,
	readNumber,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";

interface ICoastDistanceProps {
	/** Vessel length in metres to start with, 5 to 40. */
	length?: number;
	/** Question media: the coast, the zone lines and a boat, with no numbers or slider. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): ICoastDistanceProps {
	return {
		length: readNumber(props, "length", LENGTH_RANGE),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function CoastDistance({
	length = DEFAULT_LENGTH,
	hideAnswer = false,
}: ICoastDistanceProps) {
	const t = useTranslations("visuals.coast-distance");
	const [value, setValue] = useState(length);
	const distance = minDistance(value);

	if (hideAnswer) {
		return (
			<CoastScene length={length} showLabels={false} label={t("hiddenLabel")} />
		);
	}

	return (
		<div className="space-y-4">
			<LabelledSlider
				label={t("lengthSlider")}
				value={value}
				{...LENGTH_RANGE}
				display={`${value} m`}
				onChange={setValue}
			/>

			<div className="grid gap-4 md:grid-cols-2 md:items-start">
				<CoastScene
					length={value}
					minDistance={distance}
					showLabels
					label={t("sceneLabel", {
						length: value,
						distance,
						zone: SPEED_ZONE_M,
						limit: SPEED_LIMIT_KN,
					})}
				/>

				<StatusBox className="space-y-3 text-[0.9rem] leading-relaxed">
					<p className="font-serif text-lg">
						{t("heading", { size: lengthClass(value), distance })}
					</p>
					<ul className="list-disc space-y-1 pl-5">
						<li>
							{t("speedRule", { zone: SPEED_ZONE_M, limit: SPEED_LIMIT_KN })}
						</li>
						<li>{t("planingRule", { zone: SPEED_ZONE_M })}</li>
						<li>{t("exceptionRule")}</li>
					</ul>
					<p className="text-[0.8rem] text-ink/70">{t("footnote")}</p>
				</StatusBox>
			</div>
		</div>
	);
}

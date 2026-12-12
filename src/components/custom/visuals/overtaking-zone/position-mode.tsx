import { useState } from "react";
import { useTranslations } from "use-intl";
import {
	type OwnKind,
	orbitPose,
	zoneAt,
} from "@/components/custom/visuals/overtaking-zone/overtaking-geometry";
import OvertakingScene from "@/components/custom/visuals/overtaking-zone/overtaking-scene";
import OvertakingVerdict from "@/components/custom/visuals/overtaking-zone/overtaking-verdict";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";

interface IPositionModeProps {
	startAngle: number;
	ownKind: OwnKind;
}

/** Slide your boat around the other vessel and see whether that position makes you the overtaking vessel. */
export default function PositionMode({
	startAngle,
	ownKind,
}: IPositionModeProps) {
	const t = useTranslations("visuals.overtaking-zone");
	const [angle, setAngle] = useState(startAngle);
	const zone = zoneAt(angle);

	return (
		<div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
			<div className="space-y-2">
				<OvertakingScene
					own={orbitPose(angle)}
					ownKind={ownKind}
					showLane={false}
					showLabels
					label={t("position.label", { angle })}
				/>
				<LabelledSlider
					label={t("position.slider")}
					value={angle}
					min={0}
					max={359}
					display={t("fromBow", { angle })}
					onChange={setAngle}
				/>
			</div>
			<OvertakingVerdict verdict={zone} ownKind={ownKind} />
		</div>
	);
}

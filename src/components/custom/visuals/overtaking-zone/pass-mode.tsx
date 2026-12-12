import { useAnimationFrame, useInView } from "motion/react";
import { useRef, useState } from "react";
import { useTranslations } from "use-intl";
import {
	type OwnKind,
	passIsClear,
	passPose,
	zoneAt,
} from "@/components/custom/visuals/overtaking-zone/overtaking-geometry";
import OvertakingScene from "@/components/custom/visuals/overtaking-zone/overtaking-scene";
import OvertakingVerdict, {
	type VerdictId,
} from "@/components/custom/visuals/overtaking-zone/overtaking-verdict";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import PlayToggle from "@/components/custom/visuals/shared/play-toggle";
import { useAutoplay } from "@/components/custom/visuals/shared/use-autoplay";

interface IPassModeProps {
	ownKind: OwnKind;
}

const PASS_SECONDS = 9;
const HOLD_SECONDS = 2;

/** Once you start overtaking, the role stays until you are past and clear, whatever the angle shows. */
function verdictAt(progress: number): VerdictId {
	if (passIsClear(progress)) {
		return "clear";
	}

	const zone = zoneAt(passPose(progress).angle);

	return zone === "ahead" ? "still-overtaking" : zone;
}

/** Your boat overtakes on a parallel course from astern to well ahead, with the role shown at every step. */
export default function PassMode({ ownKind }: IPassModeProps) {
	const t = useTranslations("visuals.overtaking-zone");
	const [playing, setPlaying] = useAutoplay();
	const [seconds, setSeconds] = useState(0);
	const progress = Math.min(1, seconds / PASS_SECONDS);
	const pose = passPose(progress);

	const rootRef = useRef<HTMLDivElement>(null);
	const onScreen = useInView(rootRef);

	useAnimationFrame((_, delta) => {
		if (playing && onScreen) {
			setSeconds(
				(previous) => (previous + delta / 1000) % (PASS_SECONDS + HOLD_SECONDS),
			);
		}
	});

	function scrub(percent: number) {
		setPlaying(false);
		setSeconds((percent / 100) * PASS_SECONDS);
	}

	return (
		<div
			ref={rootRef}
			className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start"
		>
			<div className="space-y-2">
				<OvertakingScene
					own={pose}
					ownKind={ownKind}
					showLane
					showLabels
					label={t("pass.label")}
				/>
				<div className="flex items-end gap-3">
					<PlayToggle playing={playing} onToggle={() => setPlaying(!playing)} />
					<div className="min-w-0 flex-1">
						<LabelledSlider
							label={t("pass.slider")}
							value={Math.round(progress * 100)}
							min={0}
							max={100}
							display={t("fromBow", { angle: Math.round(pose.angle) })}
							onChange={scrub}
						/>
					</div>
				</div>
			</div>
			<OvertakingVerdict verdict={verdictAt(progress)} ownKind={ownKind} />
		</div>
	);
}

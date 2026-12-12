import { useState } from "react";
import { useTranslations } from "use-intl";
import {
	FORCES,
	smallBoatAdvice,
} from "@/components/custom/visuals/beaufort-scale/beaufort-data";
import SeaState from "@/components/custom/visuals/beaufort-scale/sea-state";
import {
	readBoolean,
	readNumber,
	readOption,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";
import VisualSlider from "@/components/custom/visuals/shared/visual-slider";

const MODES = ["explore"] as const;

interface IBeaufortScaleProps {
	mode?: (typeof MODES)[number];
	/** Force to start on, 0 to 12. */
	value?: number;
	/** Question media: the sea and the force only, with no name, speed or scale. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): IBeaufortScaleProps {
	return {
		mode: readOption(props, "mode", MODES),
		value: readNumber(props, "value", { min: 0, max: 12 }),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function BeaufortScale({
	value = 3,
	hideAnswer = false,
}: IBeaufortScaleProps) {
	const t = useTranslations("visuals.beaufort-scale");
	const [force, setForce] = useState(Math.round(value));
	const level = FORCES[force] ?? 0;

	if (hideAnswer) {
		return (
			<div className="space-y-4">
				<SeaState force={force} label={t("seaLabel", { force })} />
				<p className="font-serif text-2xl">{t("forceValue", { force })}</p>
			</div>
		);
	}

	return (
		<div className="grid gap-4 md:grid-cols-2 md:items-center">
			<SeaState
				force={force}
				label={t("seaDescription", {
					force,
					sea: t(`levels.${level}.sea`),
				})}
			/>

			<div className="space-y-3">
				<div className="flex items-end gap-3">
					<p className="font-serif text-6xl leading-none">{force}</p>
					<div className="pb-1">
						<p className="font-mono text-[0.72rem] tracking-[0.14em] text-ocean uppercase">
							{t("unit")}
						</p>
						<p className="font-serif text-xl leading-tight">
							{t(`levels.${level}.name`)}
						</p>
					</div>
				</div>
				<p className="font-mono text-[0.95rem]">{t(`levels.${level}.speed`)}</p>

				<VisualSlider
					aria-label={t("slider")}
					min={0}
					max={12}
					value={force}
					onValueChange={setForce}
				/>
				<div className="flex justify-between font-mono text-[0.7rem] text-ink/60">
					<span>0</span>
					<span>6</span>
					<span>12</span>
				</div>

				<p className="text-[0.92rem] leading-relaxed">
					{t(`levels.${level}.sea`)}
				</p>
				<p
					className="rounded-xl bg-[#ffe89a]/60 p-3 text-[0.9rem] leading-relaxed dark:bg-amber-400/15 dark:text-amber-200"
					aria-live="polite"
				>
					<span className="font-semibold">{t("adviceHeading")}</span>
					{t(`advice.${smallBoatAdvice(force)}`)}
				</p>
			</div>
		</div>
	);
}

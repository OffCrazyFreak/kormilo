import { useState } from "react";
import { useTranslations } from "use-intl";
import FireJet, {
	type JetAim,
} from "@/components/custom/visuals/fire-wind/fire-jet";
import FirePlan from "@/components/custom/visuals/fire-wind/fire-plan";
import {
	FIRE_LOCAL,
	isInSmoke,
	PEOPLE_LOCAL,
	placeOnBoat,
} from "@/components/custom/visuals/fire-wind/fire-wind-geometry";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import OptionButtons from "@/components/custom/visuals/shared/option-buttons";
import {
	readBoolean,
	readNumber,
	readOption,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";
import { cn } from "@/lib/utils";

const VIEWS = ["wind", "jet"] as const;
type FireView = (typeof VIEWS)[number];

const HEADING_RANGE = { min: 0, max: 345, step: 15 };

interface IFireWindProps {
	view?: FireView;
	/** Degrees clockwise from up that the bow points; the wind blows down the picture. */
	heading?: number;
	/** Question media: the drawing only, with no steps, verdicts or jet. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): IFireWindProps {
	return {
		view: readOption(props, "view", VIEWS),
		heading: readNumber(props, "heading", HEADING_RANGE),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function FireWind({
	view = "wind",
	heading,
	hideAnswer = false,
}: IFireWindProps) {
	const [selected, setSelected] = useState<FireView>(view);
	const [turn, setTurn] = useState(heading ?? 150);
	const [aim, setAim] = useState<JetAim>("base");
	const t = useTranslations("visuals.fire-wind");

	const fire = placeOnBoat(FIRE_LOCAL, turn);
	const smoky = PEOPLE_LOCAL.some((local) =>
		isInSmoke(fire, placeOnBoat(local, turn)),
	);

	if (hideAnswer) {
		return selected === "jet" ? (
			<FireJet aim={undefined} label={t("hiddenJetLabel")} />
		) : (
			<FirePlan heading={turn} hideAnswer label={t("hiddenPlanLabel")} />
		);
	}

	return (
		<div className="space-y-4">
			<OptionButtons
				label={t("viewGroup")}
				options={[
					{ value: "wind", label: t("views.wind") },
					{ value: "jet", label: t("views.jet") },
				]}
				value={selected}
				onChange={setSelected}
			/>

			{selected === "wind" ? (
				<div className="space-y-2">
					<FirePlan
						heading={turn}
						hideAnswer={false}
						label={t("planLabel", { turn, smoky: smoky ? "yes" : "no" })}
					/>
					<LabelledSlider
						label={t("turnLabel")}
						value={turn}
						{...HEADING_RANGE}
						display={`${turn}°`}
						onChange={setTurn}
						className="[--slider-accent:var(--ocean)]"
					/>
					<p
						aria-live="polite"
						className={cn(
							"rounded-2xl px-3 py-2 text-[0.9rem] font-medium text-white",
							smoky ? "bg-[#e0322b]" : "bg-[#14a05a]",
						)}
					>
						{smoky ? t("smoky") : t("clear")}
					</p>
					<p className="text-[0.82rem] text-ink/70">{t("sternNote")}</p>
				</div>
			) : (
				<div className="space-y-2">
					<FireJet aim={aim} label={t(`jetLabels.${aim}`)} />
					<OptionButtons
						label={t("aimGroup")}
						options={[
							{ value: "base", label: t("aims.base") },
							{ value: "top", label: t("aims.top") },
						]}
						value={aim}
						onChange={setAim}
					/>
					<p
						aria-live="polite"
						className={cn(
							"rounded-2xl px-3 py-2 text-[0.9rem] font-medium text-white",
							aim === "base" ? "bg-[#14a05a]" : "bg-[#e0322b]",
						)}
					>
						{t(`verdicts.${aim}`)}
					</p>
				</div>
			)}
		</div>
	);
}

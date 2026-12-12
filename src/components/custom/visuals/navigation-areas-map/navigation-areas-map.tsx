import { useState } from "react";
import { useTranslations } from "use-intl";
import AreasChart from "@/components/custom/visuals/navigation-areas-map/areas-chart";
import {
	AREA_IDS,
	AREAS,
	type AreaId,
	areaAt,
	CERTIFICATE_AREAS,
	certificateFor,
} from "@/components/custom/visuals/navigation-areas-map/navigation-areas";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import StatusBox from "@/components/custom/visuals/shared/status-box";
import {
	readBoolean,
	readOption,
	readStringList,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";

const CERTIFICATES = ["A", "B"] as const;
const DEFAULT_RINGS = [1, 3, 6, 12, 20];

interface INavigationAreasMapProps {
	highlight?: AreaId;
	/** Tints every area this certificate covers. */
	certificate?: (typeof CERTIFICATES)[number];
	/** Distance rings to draw, in NM. */
	rings?: number[];
	showCertificate?: boolean;
	/** Question media: area names only, with no distances, tint or licence text. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): INavigationAreasMapProps {
	const rings = readStringList(props, "rings")
		.map(Number)
		.filter((nm) => Number.isFinite(nm) && nm > 0);

	return {
		highlight: readOption(props, "highlight", AREA_IDS),
		certificate: readOption(props, "certificate", CERTIFICATES),
		rings: rings.length > 0 ? rings : undefined,
		showCertificate: readBoolean(props, "showCertificate"),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

/** Middle of an area, where the boat starts when the content highlights it. */
function middleOf(area: AreaId): number {
	const index = AREA_IDS.indexOf(area);
	const inner = AREAS[AREA_IDS[index - 1] ?? "IV"].limit;
	const outer = Number.isFinite(AREAS[area].limit) ? AREAS[area].limit : 24;

	return area === "IV" ? 0 : (inner + outer) / 2;
}

export default function NavigationAreasMap({
	highlight,
	certificate,
	rings = DEFAULT_RINGS,
	showCertificate = false,
	hideAnswer = false,
}: INavigationAreasMapProps) {
	const t = useTranslations("visuals.navigation-areas-map");
	const [distance, setDistance] = useState(highlight ? middleOf(highlight) : 2);
	const area = areaAt(distance);
	const licence = certificateFor(area);
	const tinted = certificate ? CERTIFICATE_AREAS[certificate] : [area];

	if (hideAnswer) {
		return (
			<AreasChart
				distance={distance}
				onDistanceChange={setDistance}
				tinted={[]}
				rings={[]}
			/>
		);
	}

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<AreasChart
					distance={distance}
					onDistanceChange={setDistance}
					tinted={tinted}
					rings={rings}
				/>

				<LabelledSlider
					label={t("sliderLabel")}
					value={distance}
					min={0}
					max={25}
					step={0.1}
					display={distance <= 0 ? t("inHarbour") : t("distance", { distance })}
					onChange={setDistance}
				/>
			</div>

			<div className="grid gap-2 sm:grid-cols-2">
				<StatusBox aria-live="polite">
					<p className="font-mono text-[0.72rem] tracking-[0.14em] text-ocean uppercase">
						{t("areaHeading")}
					</p>
					<p className="font-serif text-2xl">{area}</p>
					<p className="text-[0.9rem]">{t(`areas.${area}`)}</p>
				</StatusBox>

				{(showCertificate || certificate) && (
					<div className="rounded-2xl bg-[#ffe89a]/50 p-3 text-[0.9rem] leading-relaxed dark:bg-amber-400/15 dark:text-amber-200">
						{certificate ? (
							<p>
								{t.rich("certificate", {
									certificate,
									areas: CERTIFICATE_AREAS[certificate].join(", "),
									b: (chunks) => <strong>{chunks}</strong>,
								})}
							</p>
						) : (
							<p>
								{licence === "A" && t("licence.a")}
								{licence === "B" && t("licence.b")}
								{licence === null && t("licence.none")}
							</p>
						)}
						<p className="mt-1 text-[0.8rem] text-ink/70">{t("limitsNote")}</p>
					</div>
				)}
			</div>
		</div>
	);
}

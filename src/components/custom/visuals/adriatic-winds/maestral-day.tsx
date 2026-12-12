import { useState } from "react";
import { useTranslations } from "use-intl";
import {
	MAESTRAL_START_HOUR,
	maestralStrength,
} from "@/components/custom/visuals/adriatic-winds/winds";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import { PALETTE } from "@/components/custom/visuals/shared/visual-palette";

const HOURS = Array.from({ length: 61 }, (_, index) => 6 + index * 0.25);

type DayPeriod = "night" | "morning" | "rising" | "peak" | "fading";

function periodAt(hour: number): DayPeriod {
	if (hour < 8 || hour >= 20.5) {
		return "night";
	}

	if (hour < MAESTRAL_START_HOUR) {
		return "morning";
	}

	if (hour < 13) {
		return "rising";
	}

	return hour <= 16 ? "peak" : "fading";
}

/** Drag the clock through a summer day and watch the maestral rise and fall. */
export default function MaestralDay() {
	const t = useTranslations("visuals.adriatic-winds.day");
	const [hour, setHour] = useState(14);
	const path = HOURS.map(
		(h, index) =>
			`${index === 0 ? "M" : "L"}${((h - 6) / 15) * 280 + 10} ${90 - maestralStrength(h) * 70}`,
	).join(" ");
	const markerX = ((hour - 6) / 15) * 280 + 10;
	const description = t(`periods.${periodAt(hour)}`);

	return (
		<div className="space-y-2 rounded-2xl border border-ink/10 bg-paper p-3">
			<p className="font-semibold">{t("title")}</p>
			<svg
				viewBox="0 0 300 110"
				className="block w-full"
				role="img"
				aria-label={description}
			>
				<path d={`${path} L290 90 L10 90 z`} fill={PALETTE.sky} opacity="0.2" />
				<path d={path} fill="none" stroke={PALETTE.ocean} strokeWidth="2.5" />
				<line
					x1="10"
					y1="90"
					x2="290"
					y2="90"
					className="stroke-ink"
					strokeOpacity="0.3"
				/>
				{[6, 9, 12, 15, 18, 21].map((h) => (
					<text
						key={h}
						x={((h - 6) / 15) * 280 + 10}
						y="104"
						textAnchor="middle"
						fontSize="9"
						fontFamily="var(--font-mono)"
						className="fill-ink"
					>
						{h}h
					</text>
				))}
				<line
					x1={markerX}
					y1="12"
					x2={markerX}
					y2="90"
					stroke={PALETTE.sun}
					strokeWidth="2"
				/>
				<circle
					cx={markerX}
					cy={90 - maestralStrength(hour) * 70}
					r="5"
					fill={PALETTE.sun}
				/>
			</svg>
			<LabelledSlider
				label={t("hour")}
				value={hour}
				min={6}
				max={21}
				step={0.5}
				display={`${String(Math.floor(hour)).padStart(2, "0")}:${hour % 1 === 0.5 ? "30" : "00"}`}
				onChange={setHour}
				className="[--slider-accent:#ffb43c]"
			/>
			<p className="text-[0.9rem]" aria-live="polite">
				{description}
			</p>
		</div>
	);
}

import { useId, useState } from "react";
import { useTranslations } from "use-intl";
import LightPlayer from "@/components/custom/visuals/light-characteristic-reader/light-player";
import { SECTORS } from "@/components/custom/visuals/light-characteristic-reader/light-sectors";
import SectorChart from "@/components/custom/visuals/light-characteristic-reader/sector-chart";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import {
	COLOR_CODES,
	type LightColor,
} from "@/components/custom/visuals/shared/light/light-code";
import {
	MAX_INPUT_LENGTH,
	parseLightCode,
} from "@/components/custom/visuals/shared/light/parse-light-code";
import { useLightMeaning } from "@/components/custom/visuals/shared/light/use-light-meaning";
import { useAutoplay } from "@/components/custom/visuals/shared/use-autoplay";
import {
	readBoolean,
	readOption,
	readString,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const COLOR_KEYS = Object.keys(COLOR_CODES);

const PRESETS = [
	"B C Bl(4) 10s 21m 15-10M",
	"Fl(3) W 10s 21m 15M",
	"VQ(3) 5s",
	"Q(6)+LFl 15s",
	"Iso W 4s",
	"Oc R 5s",
	"Fl(2+1) R 10s",
	"Mo(A) 8s",
	"Al.Bu.Y",
];

interface ILightCharacteristicReaderProps {
	code?: string;
	/** Overrides the colour, for codes written without one, e.g. "VQ(3) 5s" with color "W". */
	color?: string;
	showSectors?: boolean;
	/** Question media: the lighthouse and its rhythm only, with no code breakdown. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): ILightCharacteristicReaderProps {
	return {
		code: readString(props, "code"),
		color: readOption(props, "color", COLOR_KEYS),
		showSectors: readBoolean(props, "showSectors"),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function LightCharacteristicReader({
	code = PRESETS[0],
	color,
	showSectors = false,
	hideAnswer = false,
}: ILightCharacteristicReaderProps) {
	const t = useTranslations("visuals.light-characteristic-reader");
	const describe = useLightMeaning();
	const inputId = useId();
	const [text, setText] = useState(color ? `${code} ${color}` : (code ?? ""));
	const [bearing, setBearing] = useState(170);
	const [playing, setPlaying] = useAutoplay();
	const light = parseLightCode(text);
	const sector = SECTORS.find(
		(item) => bearing >= item.from && bearing < item.to,
	);
	const sectorName = sector ? t("sectorName", { color: sector.color }) : "";
	const lampColor: LightColor = showSectors
		? (sector?.color ?? "white")
		: (light.colors[0] ?? "white");

	if (hideAnswer) {
		return (
			<div className="space-y-3 rounded-2xl bg-[#04142e] p-3 text-[#eaf3ff]">
				<LightPlayer
					code={text}
					color={lampColor}
					playing={playing}
					onTogglePlaying={() => setPlaying(!playing)}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<label htmlFor={inputId} className="text-[0.85rem] font-semibold">
					{t("inputLabel")}
				</label>
				<Input
					id={inputId}
					value={text}
					onChange={(event) => setText(event.target.value)}
					maxLength={MAX_INPUT_LENGTH}
					spellCheck={false}
					className="h-11 rounded-xl border-ink/20 bg-paper px-3 font-mono text-[0.95rem] shadow-none md:text-[0.95rem] dark:bg-paper"
				/>
				<div className="flex flex-wrap gap-2">
					{PRESETS.map((preset) => (
						<button
							key={preset}
							type="button"
							onClick={() => setText(preset)}
							className={cn(
								"rounded-full border px-2.5 py-1 font-mono text-[0.75rem] outline-none focus-visible:ring-[3px] focus-visible:ring-[#00aef3]/60",
								preset === text
									? "border-ink bg-brand text-white"
									: "border-ink/15 bg-paper hover:border-[#00aef3]",
							)}
						>
							{preset}
						</button>
					))}
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				<div className="space-y-3 rounded-2xl bg-[#04142e] p-3 text-[#eaf3ff]">
					<LightPlayer
						key={`${text}-${lampColor}`}
						code={text}
						color={lampColor}
						playing={playing}
						onTogglePlaying={() => setPlaying(!playing)}
					/>

					{showSectors && (
						<div className="space-y-2">
							<SectorChart bearing={bearing} />
							<LabelledSlider
								label={t("boatPosition")}
								value={bearing}
								min={96}
								max={244}
								display={sectorName}
								valueText={[`${bearing}°`, sectorName]
									.filter(Boolean)
									.join(", ")}
								onChange={setBearing}
								className="[--slider-accent:#ffb43c]"
							/>
							<p className="text-[0.85rem] leading-relaxed" aria-live="polite">
								{sector?.color === "red"
									? t("redSectorNote")
									: t("whiteSectorNote")}
							</p>
						</div>
					)}
				</div>

				<ol className="list-none space-y-2 p-0">
					{light.parts
						.map((part, position) => ({
							...part,
							id: `${position}:${part.text}`,
						}))
						.map((part) => (
							<li
								key={part.id}
								className={cn(
									"flex gap-3 rounded-xl p-3",
									part.known ? "bg-tint" : "bg-[#e0322b]/10",
								)}
							>
								<code className="shrink-0 self-start border-0 bg-paper px-2 py-0.5 font-mono text-[0.85rem] font-semibold">
									{part.text}
								</code>
								<span className="text-[0.88rem] leading-snug">
									{describe(part.meaning)}
								</span>
							</li>
						))}
					{light.colors.length > 1 && light.rhythm !== "alternating" && (
						<li className="rounded-xl bg-[#ffe89a]/50 p-3 text-[0.88rem] leading-snug dark:bg-amber-400/15 dark:text-amber-200">
							{t("multiColorNote")}
						</li>
					)}
				</ol>
			</div>
		</div>
	);
}

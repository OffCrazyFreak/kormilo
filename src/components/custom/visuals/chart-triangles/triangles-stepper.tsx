import { useTranslations } from "use-intl";
import { SLIDE } from "@/components/custom/visuals/chart-triangles/triangles-geometry";
import type { ITrianglesStep } from "@/components/custom/visuals/chart-triangles/triangles-steps";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import ResetButton from "@/components/custom/visuals/shared/reset-button";
import StatusBox from "@/components/custom/visuals/shared/status-box";

interface ITrianglesStepperProps {
	steps: ITrianglesStep[];
	step: number;
	onStepChange: (step: number) => void;
	offset: number;
	onOffsetChange: (offset: number) => void;
}

const BUTTON =
	"min-h-11 rounded-full px-5 text-[0.9rem] font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-[#00aef3]/60";

export default function TrianglesStepper({
	steps,
	step,
	onStepChange,
	offset,
	onOffsetChange,
}: ITrianglesStepperProps) {
	const t = useTranslations("visuals.chart-triangles.stepper");
	const last = steps.length - 1;
	const info = steps[step];
	const share = Math.round((offset / SLIDE) * 100);

	return (
		<div className="space-y-3">
			<p className="mb-1 font-mono text-[0.72rem] tracking-[0.18em] text-ocean">
				{t("progress", { number: step + 1, total: steps.length })}
			</p>
			<div aria-live="polite">
				<h4 className="font-serif text-[1.15rem] leading-snug">
					{info?.title}
				</h4>
				<p className="mt-1 min-h-[5.5rem] text-[0.95rem] leading-snug text-ink">
					{info?.text}
				</p>
			</div>

			{step === 3 && (
				<LabelledSlider
					label={t("slider")}
					value={share}
					min={0}
					max={100}
					display={share === 100 ? t("throughCentre") : `${share} %`}
					onChange={(value) => onOffsetChange((value / 100) * SLIDE)}
				/>
			)}

			<div className="flex flex-wrap gap-2">
				<button
					type="button"
					onClick={() => onStepChange(step - 1)}
					disabled={step === 0}
					className={`${BUTTON} border border-ink/15 bg-paper text-ink enabled:hover:border-[#00aef3] disabled:opacity-40`}
				>
					{t("back")}
				</button>
				<button
					type="button"
					onClick={() => onStepChange(step < last ? step + 1 : 0)}
					className={`${BUTTON} bg-brand text-white hover:bg-[#0a63b0]`}
				>
					{step < last ? t("next") : t("repeat")}
				</button>
				<ResetButton onReset={() => onStepChange(0)} disabled={step === 0} />
			</div>

			{step === last && (
				<StatusBox as="p" className="text-[0.85rem] leading-snug text-ink">
					{t("note")}
				</StatusBox>
			)}
		</div>
	);
}

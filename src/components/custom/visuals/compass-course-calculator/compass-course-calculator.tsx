import { useState } from "react";
import { useFormatter, useTranslations } from "use-intl";
import {
	compassFromMagnetic,
	formatCorrection,
	formatCourse,
	magneticFromTrue,
	pointCode,
	quadrantsAt,
	reciprocal,
} from "@/components/custom/visuals/compass-course-calculator/course-math";
import RoseDial from "@/components/custom/visuals/compass-course-calculator/rose-dial";
import LabelledSlider from "@/components/custom/visuals/shared/labelled-slider";
import StatusBox from "@/components/custom/visuals/shared/status-box";
import { PALETTE } from "@/components/custom/visuals/shared/visual-palette";
import {
	readBoolean,
	readNumber,
	readOption,
	type VisualProps,
} from "@/components/custom/visuals/shared/visual-props";

const MODES = ["course", "variation-deviation"] as const;
const COURSE_RANGE = { min: 0, max: 359 };
const CORRECTION_RANGE = { min: -10, max: 10 };

interface ICompassCourseCalculatorProps {
	/** "course" reads a heading; "variation-deviation" converts true course to compass course. */
	mode?: (typeof MODES)[number];
	trueCourse?: number;
	/** Degrees, east plus and west minus. */
	variation?: number;
	deviation?: number;
	/** Question media: the rose and the heading only, with no worked answer. */
	hideAnswer?: boolean;
}

export function fromVisualProps(
	props: VisualProps | undefined,
): ICompassCourseCalculatorProps {
	return {
		mode: readOption(props, "mode", MODES),
		trueCourse: readNumber(props, "trueCourse", COURSE_RANGE),
		variation: readNumber(props, "variation", CORRECTION_RANGE),
		deviation: readNumber(props, "deviation", CORRECTION_RANGE),
		hideAnswer: readBoolean(props, "hideAnswer"),
	};
}

export default function CompassCourseCalculator({
	mode = "course",
	trueCourse = 45,
	variation = 3,
	deviation = -2,
	hideAnswer = false,
}: ICompassCourseCalculatorProps) {
	const t = useTranslations("visuals.compass-course-calculator");
	const format = useFormatter();
	const [course, setCourse] = useState(trueCourse);
	const [variationValue, setVariation] = useState(variation);
	const [deviationValue, setDeviation] = useState(deviation);
	const [drift, setDrift] = useState(0);
	const magnetic = magneticFromTrue(course, variationValue);
	const compass = compassFromMagnetic(magnetic, deviationValue);
	const point = pointCode(course);
	const quadrants = quadrantsAt(course);
	const conversion = mode === "variation-deviation";

	if (hideAnswer) {
		return (
			<div className="mx-auto w-full max-w-80">
				<RoseDial
					heading={trueCourse}
					onHeadingChange={() => undefined}
					label={t("roseLabel", {
						course: formatCourse(trueCourse, format),
					})}
					norths={[]}
				/>
			</div>
		);
	}

	return (
		<div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
			<div className="mx-auto w-full max-w-80">
				<RoseDial
					heading={course}
					onHeadingChange={setCourse}
					label={t("roseLabel", {
						course: formatCourse(course, format),
					})}
					norths={
						conversion
							? [
									{ id: "true", offset: 0, color: PALETTE.navy },
									{
										id: "magnetic",
										offset: variationValue * 3,
										color: PALETTE.sky,
									},
									{
										id: "compass",
										offset: (variationValue + deviationValue) * 3,
										color: "#e0322b",
									},
								]
							: []
					}
					track={conversion && drift !== 0 ? course + drift : undefined}
				/>
				{conversion && (
					<p className="mt-3 text-center text-[0.72rem] text-ink/60">
						{t("scaleNote")}
					</p>
				)}
			</div>

			<div className="space-y-4">
				<LabelledSlider
					label={conversion ? t("sliders.trueCourse") : t("sliders.course")}
					value={course}
					min={COURSE_RANGE.min}
					max={COURSE_RANGE.max}
					display={formatCourse(course, format)}
					onChange={setCourse}
				/>

				{conversion ? (
					<>
						<LabelledSlider
							label={t("sliders.variation")}
							value={variationValue}
							min={CORRECTION_RANGE.min}
							max={CORRECTION_RANGE.max}
							display={formatCorrection(variationValue, format)}
							onChange={setVariation}
						/>
						<LabelledSlider
							label={t("sliders.deviation")}
							value={deviationValue}
							min={CORRECTION_RANGE.min}
							max={CORRECTION_RANGE.max}
							display={formatCorrection(deviationValue, format)}
							onChange={setDeviation}
						/>

						<StatusBox as="dl" className="space-y-2 font-mono text-[0.85rem]">
							<div className="flex flex-wrap justify-between gap-x-3">
								<dt>{t("formulas.magnetic")}</dt>
								<dd>
									{course} - ({variationValue}) ={" "}
									<strong>{formatCourse(magnetic, format)}</strong>
								</dd>
							</div>
							<div className="flex flex-wrap justify-between gap-x-3">
								<dt>{t("formulas.compass")}</dt>
								<dd>
									{Math.round(magnetic * 10) / 10} - ({deviationValue}) ={" "}
									<strong className="text-[#b02a22] dark:text-red-300">
										{formatCourse(compass, format)}
									</strong>
								</dd>
							</div>
						</StatusBox>
						<p className="text-[0.82rem] leading-relaxed text-ink/75">
							{t("conversionNote")}
						</p>

						<LabelledSlider
							label={t("sliders.drift")}
							value={drift}
							min={-20}
							max={20}
							display={
								drift === 0
									? t("sliders.noDrift")
									: t("sliders.driftValue", {
											side: drift > 0 ? "right" : "left",
											degrees: Math.abs(drift),
										})
							}
							onChange={setDrift}
						/>
						{drift !== 0 && (
							<p className="text-[0.82rem] leading-relaxed">
								{t.rich("driftNote", {
									course: formatCourse(course + drift, format),
									degrees: Math.abs(drift),
									mono: (chunks) => <span className="font-mono">{chunks}</span>,
								})}
							</p>
						)}
					</>
				) : (
					<StatusBox
						as="dl"
						className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-[0.9rem]"
					>
						<dt className="text-ink/60">{t("reading.course")}</dt>
						<dd className="font-mono font-semibold">
							{formatCourse(course, format)}
						</dd>
						<dt className="text-ink/60">{t("reading.direction")}</dt>
						<dd>
							{t("reading.directionValue", {
								name: t(`points.${point}`),
								code: point,
							})}
						</dd>
						<dt className="text-ink/60">{t("reading.quadrant")}</dt>
						<dd>
							{quadrants.second
								? t("reading.onBorder", {
										first: quadrants.first,
										second: quadrants.second,
									})
								: t("reading.inQuadrant", { quadrant: quadrants.first })}
						</dd>
						<dt className="text-ink/60">{t("reading.reciprocal")}</dt>
						<dd className="font-mono">
							{formatCourse(reciprocal(course), format)}
						</dd>
					</StatusBox>
				)}
			</div>
		</div>
	);
}

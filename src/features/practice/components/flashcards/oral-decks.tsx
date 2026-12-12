import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { useTranslations } from "use-intl";
import SwitchRow from "@/components/custom/form/switch-row";
import PageShell from "@/components/custom/layout/page-shell";
import { EXAM_SUBJECT_IDS } from "@/content/voditelj-brodice/subjects";
import { deckTitle } from "@/features/practice/utils/deck-title";
import useCourse from "@/lib/content/course-context";
import { toStudyDay } from "@/lib/dates/study-day";
import {
	ALL_DECKS,
	type DeckId,
	deckCards,
	deckStats,
	type IDeckStats,
	RECURRING_DECK,
} from "@/lib/practice/flashcard-deck";
import useProgress from "@/lib/progress/use-progress";

function statsLine(
	stats: IDeckStats,
	ready: boolean,
	t: ReturnType<typeof useTranslations<"practice">>,
): string {
	const total = t("oral.statsTotal", { count: stats.total });

	if (!ready || stats.fresh === stats.total) {
		return total;
	}

	const parts = [total];

	if (stats.due > 0) {
		parts.push(t("oral.statsDue", { count: stats.due }));
	}

	if (stats.fresh > 0) {
		parts.push(t("oral.statsNew", { count: stats.fresh }));
	}

	if (stats.unknown > 0) {
		parts.push(t("oral.statsUnknown", { count: stats.unknown }));
	}

	return parts.join(", ");
}

export default function OralDecks() {
	const course = useCourse();

	const { progress, ready, level } = useProgress();
	const t = useTranslations("practice");
	const today = toStudyDay(new Date());
	const { izvorna } = useSearch({ from: "/_app/vjezba/usmeno/" });
	const navigate = useNavigate({ from: "/vjezba/usmeno/" });

	const decks = ([ALL_DECKS, RECURRING_DECK, ...EXAM_SUBJECT_IDS] as DeckId[])
		.map((deck) => {
			const cards = deckCards(course, level, deck, {
				asAskedOnly: izvorna,
			});

			return { deck, stats: deckStats(cards, progress.cardBoxes, today) };
		})
		.filter(({ stats }) => stats.total > 0);

	return (
		<PageShell width="reading">
			<Link
				to="/vjezba"
				className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[0.92rem] font-semibold text-ocean dark:text-[#4cc2ff]"
			>
				<ChevronLeft className="size-4" aria-hidden="true" />
				{t("title")}
			</Link>
			<h1 className="font-serif text-3xl leading-tight sm:text-4xl">
				{t("oral.title")}
			</h1>
			<p className="mt-2 max-w-xl text-[1rem] leading-relaxed text-muted-foreground">
				{t("oral.intro")}
			</p>

			<div className="mt-8 rounded-2xl border border-border p-4">
				<SwitchRow
					title={t("oral.asAskedTitle")}
					description={t("oral.asAskedDescription")}
					checked={izvorna}
					onCheckedChange={(checked) =>
						navigate({
							to: "/vjezba/usmeno",
							search: { izvorna: checked || undefined },
							replace: true,
						})
					}
				/>
			</div>

			<ul className="mt-4 space-y-3">
				{decks.map(({ deck, stats }) => (
					<li key={deck}>
						<Link
							to="/vjezba/usmeno/$deck"
							params={{ deck }}
							search={{ izvorna: izvorna || undefined }}
							className="flex min-h-16 items-center gap-3 rounded-[0.8rem] border border-border bg-card p-4 text-foreground outline-none hover:border-ocean/40 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60 dark:hover:border-[#4cc2ff]/50"
						>
							<span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-ocean dark:bg-accent dark:text-[#4cc2ff]">
								<Layers className="size-5" aria-hidden="true" />
							</span>
							<span className="min-w-0 flex-1">
								<span className="block font-semibold leading-snug">
									{deckTitle(deck, course.subjectLabels, t)}
								</span>
								<span className="text-[0.85rem] text-muted-foreground">
									{statsLine(stats, ready, t)}
								</span>
							</span>
							<ChevronRight
								className="size-5 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
						</Link>
					</li>
				))}
			</ul>
		</PageShell>
	);
}

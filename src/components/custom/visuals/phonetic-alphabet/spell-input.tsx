import { useId, useState } from "react";
import { useTranslations } from "use-intl";
import {
	say,
	spell,
} from "@/components/custom/visuals/phonetic-alphabet/phonetic-data";
import StatusBox from "@/components/custom/visuals/shared/status-box";
import { Input } from "@/components/ui/input";

/** Type any word and see it spelled with code words. */
export default function SpellInput() {
	const t = useTranslations("visuals.phonetic-alphabet.input");
	const id = useId();
	const [text, setText] = useState("Galeb");
	const spelled = spell(text);

	return (
		<StatusBox className="space-y-2">
			<label htmlFor={id} className="text-[0.85rem] font-semibold">
				{t("label")}
			</label>
			<Input
				id={id}
				value={text}
				maxLength={24}
				onChange={(event) => setText(event.target.value)}
				className="h-11 rounded-xl border-ink/20 bg-paper px-3 text-[0.95rem] shadow-none md:text-[0.95rem] dark:bg-paper"
			/>
			<ol className="flex list-none flex-wrap gap-2 p-0" aria-live="polite">
				{spelled
					.map((item, position) => ({
						...item,
						id: `${position}:${item.symbol}`,
					}))
					.map((item) => (
						<li
							key={item.id}
							className="rounded-xl bg-paper px-2.5 py-1 text-[0.88rem]"
						>
							<span className="font-mono font-bold">{item.symbol}</span>{" "}
							{item.word ? say(item.word) : "?"}
							{item.hasMark && (
								<span className="text-ink/60">{t("hasMark")}</span>
							)}
						</li>
					))}
			</ol>
		</StatusBox>
	);
}

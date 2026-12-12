import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import LevelForm from "@/components/custom/app-shell/level-form";
import ThemeSwitch from "@/components/custom/app-shell/theme-switch";
import DrivingLicenceField from "@/components/custom/exam-settings/driving-licence-field";
import ExamOfficeField from "@/components/custom/exam-settings/exam-office-field";
import ExamPassedSwitch from "@/components/custom/exam-settings/exam-passed-switch";
import LanguageSwitch from "@/components/custom/layout/language-switch";
import SheetScrollBody from "@/components/custom/scroll-fade/sheet-scroll-body";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

interface ILevelSheetProps {
	/** The element that opens the sheet, such as the level chip. */
	children: ReactNode;
}

export default function LevelSheet({ children }: ILevelSheetProps) {
	const t = useTranslations("appShell.levelSheet");
	const tCommon = useTranslations("common");

	return (
		<Sheet>
			<SheetTrigger asChild>{children}</SheetTrigger>

			<SheetContent
				side="bottom"
				className="mx-auto max-h-[90svh] max-w-xl gap-0 overflow-hidden rounded-t-[1.6rem] p-0"
			>
				<SheetScrollBody>
					<SheetTitle className="font-serif text-xl">{t("title")}</SheetTitle>
					<SheetDescription className="mt-1">
						{t("description")}
					</SheetDescription>

					<LevelForm className="mt-4" />

					<div className="mt-4 space-y-4">
						<ExamPassedSwitch />
						<DrivingLicenceField />
						<ExamOfficeField />
						<ThemeSwitch />
						<LanguageSwitch />
					</div>

					<SheetClose asChild>
						<Button className="mt-4 h-12 w-full rounded-full text-[1rem] font-semibold">
							{tCommon("done")}
						</Button>
					</SheetClose>
				</SheetScrollBody>
			</SheetContent>
		</Sheet>
	);
}

import type { IReminderSettings } from "@/features/account/utils/reminder-schema";

/** Why the reminder switch is replaced by a sentence; each value is a key under `account.reminders`. */
type ReminderBlocker =
	| "passed"
	| "unavailable"
	| "needsInstall"
	| "unsupported"
	| "denied";

export interface IBrowserPush {
	pushSupported: boolean;
	blocked: boolean;
	// An iPhone or iPad where the app is still a browser tab, which gets no push.
	needsInstall: boolean;
}

function settingsBlocker(settings: IReminderSettings): ReminderBlocker | null {
	// A learner whose reminder is already on keeps the switch even when the server lost its keys, so they can turn it off.
	if (!settings.available && !settings.enabled) {
		return "unavailable";
	}

	return null;
}

function unsupportedBlocker(needsInstall: boolean): ReminderBlocker {
	return needsInstall ? "needsInstall" : "unsupported";
}

function offBlocker(browser: IBrowserPush): ReminderBlocker | null {
	if (!browser.pushSupported) {
		return unsupportedBlocker(browser.needsInstall);
	}

	return browser.blocked ? "denied" : null;
}

// A learner who already has the reminder on keeps the switch whatever this browser can do, so they can always turn it off.
function browserBlocker(
	enabled: boolean,
	browser: IBrowserPush,
): ReminderBlocker | null {
	return enabled ? null : offBlocker(browser);
}

/** `passed` comes from the progress on this device, not from the saved settings, so the switch for it hides the reminder at once. */
export function reminderBlocker(
	settings: IReminderSettings,
	browser: IBrowserPush,
	passed: boolean,
): ReminderBlocker | null {
	if (passed) {
		return "passed";
	}

	return settingsBlocker(settings) ?? browserBlocker(settings.enabled, browser);
}

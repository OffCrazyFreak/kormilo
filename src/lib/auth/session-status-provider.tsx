import { type ReactNode, useEffect } from "react";
import { authClient } from "@/lib/auth/auth-client";
import {
	AuthStatusContext,
	type ViewerState,
} from "@/lib/auth/auth-status-context";
import useViewerHint from "@/lib/auth/use-viewer-hint";
import { clearViewerHint, saveViewerHint } from "@/lib/auth/viewer-hint";

const RETRY_DELAYS_MS = [2_000, 6_000, 15_000];

interface ISessionStatusProviderProps {
	children: ReactNode;
}

function useViewerState(): ViewerState {
	const session = authClient.useSession();
	const hint = useViewerHint();
	const user = session.data?.user;
	const signedInName = user?.name;
	const signedInImage = user?.image ?? null;
	// A failed probe says nothing about sign-out, so only a clean answer may clear the remembered viewer.
	const settled = !session.isPending && !session.error;

	useEffect(() => {
		if (!settled) {
			return;
		}

		if (signedInName !== undefined) {
			saveViewerHint({ name: signedInName, image: signedInImage });
		} else {
			clearViewerHint();
		}
	}, [settled, signedInName, signedInImage]);

	// A check that failed before any answer says nothing about sign-out either, so it is asked again a few times instead of waiting for the next focus.
	const unanswered = Boolean(session.error) && !user;
	const { refetch } = session;

	useEffect(() => {
		if (!unanswered) {
			return;
		}

		const timers = RETRY_DELAYS_MS.map((delay) =>
			window.setTimeout(() => void refetch(), delay),
		);

		return () => {
			for (const timer of timers) {
				window.clearTimeout(timer);
			}
		};
	}, [unanswered, refetch]);

	// Meanwhile a remembered viewer keeps the account spot instead of being shown as signed out.
	if (session.isPending || (unanswered && hint !== null)) {
		return { status: "loading", hint };
	}

	return user
		? {
				status: "signed-in",
				user: {
					id: user.id,
					name: user.name,
					email: user.email,
					image: user.image ?? null,
				},
			}
		: { status: "anonymous" };
}

/** Provides the viewer from the better-auth session; mounted only while sign-in is on, because the session hook calls /api/auth. */
export default function SessionStatusProvider({
	children,
}: ISessionStatusProviderProps) {
	const viewer = useViewerState();

	return (
		<AuthStatusContext value={{ googleSignIn: true, viewer }}>
			{children}
		</AuthStatusContext>
	);
}

import { useContext } from "react";
import {
	AuthStatusContext,
	type IAuthStatus,
} from "@/lib/auth/auth-status-context";

export default function useAuthStatus(): IAuthStatus {
	return useContext(AuthStatusContext);
}

// The remembered viewer already fills the account spot while the session loads.
export function showsAccountMenu({ viewer }: IAuthStatus): boolean {
	return (
		viewer.status === "signed-in" ||
		(viewer.status === "loading" && viewer.hint !== null)
	);
}

// A loading session without a remembered viewer is most likely anonymous, so the button stays and the page does not jump.
export function canOfferSignIn(status: IAuthStatus): boolean {
	return status.googleSignIn && !showsAccountMenu(status);
}

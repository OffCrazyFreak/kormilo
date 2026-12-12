import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { type ReactNode, useEffect } from "react";
import { IntlProvider } from "use-intl";
import ThemeSync from "@/components/custom/app-shell/theme-sync";
import TanStackQueryDevtools from "@/components/custom/devtools/query-devtools-plugin";
import BackToTopButton from "@/components/custom/layout/back-to-top-button";
import RouteFocus from "@/components/custom/layout/route-focus";
import RequestPersistentStorage from "@/components/custom/pwa/request-persistent-storage";
import ServiceWorkerRegistration from "@/components/custom/pwa/service-worker-registration";
import { TooltipProvider } from "@/components/ui/tooltip";
import AnalyticsBridge from "@/lib/analytics/analytics-bridge";
import { authConfigQueryOptions } from "@/lib/auth/auth-config.functions";
import AuthStatusProvider from "@/lib/auth/auth-status-provider";
import { loadAreas } from "@/lib/content/load-course";
import loadMessages from "@/lib/i18n/load-messages";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { iosStartupImages } from "@/lib/pwa/ios-startup-images";
import manifestHref from "@/lib/pwa/manifest-href";
import fallbackMessages from "@/messages/fallback.json";
import appCss from "@/styles.css?url";

interface IRouterContext {
	queryClient: QueryClient;
	getLocale: () => Locale;
}

interface IRootDocumentProps {
	children: ReactNode;
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

// Chrome fires beforeinstallprompt before hydration and never again, so the event is kept on window for the install store to adopt.
const INSTALL_CAPTURE_SCRIPT = `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__installPrompt=e;});`;

// Netlify's live-site HTML processing inserts a comment and a line break at the start of <head>. React finds that stray text in <head>, throws error #418 and renders the whole page again in the browser, so the nodes are removed before hydration. Only whitespace and Netlify comments go, nothing React rendered.
const HEAD_CLEANUP_SCRIPT = `(function(){var head=document.head;for(var node=head.firstChild,next;node;node=next){next=node.nextSibling;var isNetlifyComment=node.nodeType===8&&/netlify/i.test(node.nodeValue||'');var isBlankText=node.nodeType===3&&!(node.nodeValue||'').trim();if(isNetlifyComment||isBlankText){head.removeChild(node)}}})();`;

export const Route = createRootRouteWithContext<IRouterContext>()({
	head: ({ loaderData }) => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				// viewport-fit=cover makes env(safe-area-inset-*) work; the keyboard resizes the page, so fixed bars move up instead of hiding behind it (iOS Safari ignores that).
				content:
					"width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
			},
			{
				name: "theme-color",
				content: "#f6fafe",
				media: "(prefers-color-scheme: light)",
			},
			{
				name: "theme-color",
				content: "#04122a",
				media: "(prefers-color-scheme: dark)",
			},
			{ name: "apple-mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-title", content: "Kormilo" },
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "default",
			},
			{
				title: "Kormilo",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
			{ rel: "icon", href: "/favicon.ico", sizes: "48x48" },
			{
				rel: "apple-touch-icon",
				href: "/brand/icons/apple-touch-icon-180.png",
				sizes: "180x180",
			},
			{
				rel: "manifest",
				href: manifestHref(
					(loaderData as { locale: Locale } | undefined)?.locale ??
						DEFAULT_LOCALE,
				),
			},
			...iosStartupImages.map((image) => ({
				rel: "apple-touch-startup-image",
				href: image.url,
				media: image.media,
			})),
		],
	}),
	// The auth config is cached for the whole visit, so client navigations never call the server for it again. The messages are one chunk per language (see vite.config.ts), named so the service worker leaves the other languages out of its precache.
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(authConfigQueryOptions());

		const locale = context.getLocale();
		const [messages, areas] = await Promise.all([
			loadMessages(locale),
			loadAreas(locale),
		]);

		return { locale, messages, areas };
	},
	shellComponent: RootDocument,
});

// A tap during a running page transition rejects the browser's transition promises with an AbortError that TanStack Router does not catch (TanStack/router#8776); it is harmless, so it is kept out of the console and error reports.
function ignoreTransitionAborts() {
	function handle(event: PromiseRejectionEvent) {
		if (
			event.reason instanceof DOMException &&
			event.reason.name === "AbortError"
		) {
			event.preventDefault();
		}
	}

	window.addEventListener("unhandledrejection", handle);

	return () => window.removeEventListener("unhandledrejection", handle);
}

function RootDocument({ children }: IRootDocumentProps) {
	useEffect(ignoreTransitionAborts, []);

	// Undefined when the root loader failed: the shell then still renders, in Croatian, around the error page.
	const loaderData = Route.useLoaderData() as
		| { locale: Locale; messages: Record<string, unknown> }
		| undefined;
	const locale = loaderData?.locale ?? DEFAULT_LOCALE;
	// A few Croatian texts are bundled for the error page that shows when the loader failed.
	const messages = loaderData?.messages ?? fallbackMessages;

	return (
		<html lang={locale} suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: runs before hydration, see HEAD_CLEANUP_SCRIPT */}
				<script dangerouslySetInnerHTML={{ __html: HEAD_CLEANUP_SCRIPT }} />
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: must run before hydration, see INSTALL_CAPTURE_SCRIPT */}
				<script dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline theme script must run before hydration to prevent a flash of the wrong theme */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<HeadContent />
			</head>
			<body className="font-sans antialiased [overflow-wrap:anywhere] selection:bg-[rgba(0,174,243,0.22)]">
				<IntlProvider
					locale={locale}
					messages={messages}
					timeZone="Europe/Zagreb"
				>
					<AuthStatusProvider>
						<TooltipProvider>
							<AnalyticsBridge />
							<ThemeSync />
							<RouteFocus />
							{children}
							<BackToTopButton />
							<ServiceWorkerRegistration />
							<RequestPersistentStorage />
						</TooltipProvider>
					</AuthStatusProvider>
				</IntlProvider>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}

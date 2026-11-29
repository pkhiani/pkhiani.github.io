/**
 * Click tracking with Umami (script tag in public/index.html).
 *
 * Umami's free plan records custom events. Each tracked click shows up in
 * Umami under Events, named after what was clicked (e.g. "link: Asymmetrix"),
 * with properties saying where on the site it was clicked and where it went.
 *
 * Two layers:
 *  1. trackProps() puts Umami's data-umami-event attributes on a link.
 *     Umami's own script records those, and for links that open in the same
 *     tab it waits for the event to be sent before navigating.
 *  2. initClickTracking() catches any outbound link that was not tagged,
 *     so nothing goes untracked if a link is added later.
 */

const MAX_NAME = 50; // Umami's limit for event names

const eventName = (label) => `link: ${label}`.slice(0, MAX_NAME);

export const trackProps = (label, { location, url } = {}) => {
	const props = { "data-umami-event": eventName(label) };
	if (location) props["data-umami-event-location"] = location;
	if (url) props["data-umami-event-url"] = url;
	return props;
};

export const track = (name, data) => {
	try {
		if (window.umami && typeof window.umami.track === "function") {
			window.umami.track(name.slice(0, MAX_NAME), data);
		}
	} catch (e) {
		// Analytics must never break the site.
	}
};

let initialised = false;

export const initClickTracking = () => {
	if (initialised || typeof document === "undefined") return;
	initialised = true;

	document.addEventListener(
		"click",
		(event) => {
			const a = event.target.closest && event.target.closest("a[href]");
			if (!a || a.hasAttribute("data-umami-event")) return;
			let url;
			try {
				url = new URL(a.href, window.location.href);
			} catch (e) {
				return;
			}
			const external = url.origin !== window.location.origin;
			const mail = url.protocol === "mailto:";
			if (!external && !mail) return;
			const label =
				a.getAttribute("aria-label") ||
				a.textContent.trim().replace(/\s+/g, " ") ||
				url.hostname;
			track(eventName(label), {
				location: window.location.pathname,
				url: url.href,
			});
		},
		true
	);
};

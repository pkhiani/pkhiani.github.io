/**
 * Click tracking with Umami (script tag in public/index.html).
 *
 * Umami's free plan records custom events. They show up in Umami under
 * Events, with properties you can filter and group by:
 *
 *   "visit from: Instagram"   once per browser session, on arrival
 *   "link: Asymmetrix"        every link click
 *
 * Every event carries `source` (which app or site the visitor came from),
 * and clicks also carry `location` (which part of the site) and `url`
 * (where the link goes).
 *
 * Working out the source (first match wins):
 *   1. ?utm_source=... on the link you put in a bio
 *   2. the in-app browser's user agent. Instagram, TikTok, Facebook etc.
 *      open links in their own browser and often hide the referrer, but
 *      they identify themselves, which is how Linktree knows too
 *   3. the referrer (the site the visitor clicked from)
 *   4. what we saw earlier in this session ("direct" otherwise)
 *
 * Page views are sent from here too (the script tag has
 * data-auto-pageview="false"), so the referrer can be corrected. Meta routes
 * Instagram clicks through facebook.com / m.facebook.com / l.facebook.com,
 * which Umami's Referrers report would otherwise show as Facebook.
 *
 * Two layers for clicks:
 *  1. trackProps() puts Umami's data-umami-event attributes on a link.
 *     Umami's own script records those, and for links that open in the same
 *     tab it waits for the event to be sent before navigating.
 *  2. initClickTracking() catches any outbound link that was not tagged,
 *     so nothing goes untracked if a link is added later.
 */

const MAX_NAME = 50; // Umami's limit for event names

// In-app browsers, matched against the user agent.
const IN_APP = [
	["instagram", /Instagram/i],
	["facebook", /FBAN|FBAV|FB_IAB|FBIOS/],
	["tiktok", /musical_ly|BytedanceWebview|TikTok|trill_/i],
	["linkedin", /LinkedInApp/i],
	["x", /Twitter/i],
	["snapchat", /Snapchat/i],
	["pinterest", /Pinterest/i],
	["reddit", /RedditApp|Reddit\//i],
	["line", /\bLine\//],
	["youtube", /com\.google\.ios\.youtube|YouTubeApp/i],
];

// Referrer hostnames (matched against the end of the hostname).
const REFERRERS = [
	["instagram", /(^|\.)instagram\.com$/],
	["facebook", /(^|\.)(facebook\.com|fb\.com|fb\.me)$/],
	["tiktok", /(^|\.)tiktok\.com$/],
	["linkedin", /(^|\.)(linkedin\.com|lnkd\.in)$/],
	["x", /(^|\.)(twitter\.com|x\.com|t\.co)$/],
	["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
	["reddit", /(^|\.)reddit\.com$/],
	["snapchat", /(^|\.)snapchat\.com$/],
	["pinterest", /(^|\.)pinterest\.[a-z.]+$/],
	["medium", /(^|\.)medium\.com$/],
	["github", /(^|\.)github\.com$/],
	["telegram", /(^|\.)(t\.me|telegram\.org)$/],
	["google", /(^|\.)google\.[a-z.]+$/],
	["bing", /(^|\.)bing\.com$/],
	["duckduckgo", /(^|\.)duckduckgo\.com$/],
];

const UTM_ALIASES = {
	ig: "instagram",
	insta: "instagram",
	fb: "facebook",
	tt: "tiktok",
	twitter: "x",
	li: "linkedin",
	yt: "youtube",
};

const LABELS = {
	instagram: "Instagram",
	facebook: "Facebook",
	tiktok: "TikTok",
	linkedin: "LinkedIn",
	x: "X",
	snapchat: "Snapchat",
	pinterest: "Pinterest",
	reddit: "Reddit",
	line: "Line",
	youtube: "YouTube",
	medium: "Medium",
	github: "GitHub",
	telegram: "Telegram",
	google: "Google",
	bing: "Bing",
	duckduckgo: "DuckDuckGo",
	direct: "Direct",
};

export const sourceLabel = (source) =>
	LABELS[source] || source.charAt(0).toUpperCase() + source.slice(1);

/**
 * Pure function, so it can be tested without a browser.
 * @param {{ ua?: string, referrer?: string, utm?: string, ownHost?: string }} input
 * @returns {string} a short lowercase name such as "instagram" or "direct"
 */
export const classifySource = ({ ua = "", referrer = "", utm = "", ownHost = "" }) => {
	const tag = utm.trim().toLowerCase().slice(0, 30);
	if (tag) return UTM_ALIASES[tag] || tag;

	for (const [name, pattern] of IN_APP) {
		if (pattern.test(ua)) return name;
	}

	if (referrer) {
		let host = "";
		try {
			host = new URL(referrer).hostname.toLowerCase();
		} catch (e) {
			host = "";
		}
		if (host && host !== ownHost) {
			for (const [name, pattern] of REFERRERS) {
				if (pattern.test(host)) return name;
			}
			return host.replace(/^www\./, "").slice(0, 30);
		}
	}

	return "direct";
};

const STORAGE_KEY = "pk-source";

const readStored = () => {
	try {
		return window.sessionStorage.getItem(STORAGE_KEY);
	} catch (e) {
		return null;
	}
};

const writeStored = (value) => {
	try {
		window.sessionStorage.setItem(STORAGE_KEY, value);
	} catch (e) {
		// Private mode etc.: fine, we just won't remember it.
	}
};

let cachedSource = null;

/**
 * Where this visitor came from. The first answer that isn't "direct" is
 * remembered for the browser session, so clicks made after navigating
 * around the site still carry the original source.
 */
export const getSource = () => {
	if (cachedSource) return cachedSource;
	if (typeof window === "undefined") return "direct";

	const detected = classifySource({
		ua: navigator.userAgent || "",
		referrer: document.referrer || "",
		utm: new URLSearchParams(window.location.search).get("utm_source") || "",
		ownHost: window.location.hostname,
	});

	if (detected !== "direct") {
		writeStored(detected);
		cachedSource = detected;
	} else {
		cachedSource = readStored() || "direct";
	}
	return cachedSource;
};

const META_HOSTS = /(^|\.)(facebook\.com|fb\.com|fb\.me|instagram\.com)$/;
const INSTAGRAM_REFERRER = "https://l.instagram.com/";

/**
 * Instagram hands clicks to Meta's redirect domains, so the referrer often
 * says Facebook. When we know the visit is from Instagram and the referrer
 * is empty or one of Meta's domains, report Instagram instead. Any other
 * referrer (t.co, google, ...) is left alone.
 */
export const correctedReferrer = (source, referrer = "") => {
	if (source !== "instagram") return referrer;
	if (!referrer) return INSTAGRAM_REFERRER;
	try {
		const host = new URL(referrer).hostname.toLowerCase();
		return META_HOSTS.test(host) ? INSTAGRAM_REFERRER : referrer;
	} catch (e) {
		return referrer;
	}
};

const eventName = (label) => `link: ${label}`.slice(0, MAX_NAME);

// Email addresses are not worth logging with every click: record "mailto".
const loggableUrl = (url) => (/^mailto:/i.test(url) ? "mailto" : url);

export const trackProps = (label, { location, url } = {}) => {
	const props = {
		"data-umami-event": eventName(label),
		"data-umami-event-source": getSource(),
	};
	if (location) props["data-umami-event-location"] = location;
	if (url) props["data-umami-event-url"] = loggableUrl(url);
	return props;
};

// Umami's script loads deferred, so give it a moment if it isn't ready yet.
const whenUmami = (fn, tries = 0) => {
	if (window.umami && typeof window.umami.track === "function") {
		fn(window.umami);
	} else if (tries < 40) {
		window.setTimeout(() => whenUmami(fn, tries + 1), 250);
	}
};

export const track = (name, data) => {
	try {
		whenUmami((umami) =>
			umami.track(name.slice(0, MAX_NAME), { source: getSource(), ...data })
		);
	} catch (e) {
		// Analytics must never break the site.
	}
};

const trackPageview = () => {
	try {
		whenUmami((umami) =>
			umami.track((props) => ({
				...props,
				referrer: correctedReferrer(getSource(), props.referrer),
			}))
		);
	} catch (e) {
		// Analytics must never break the site.
	}
};

const trackVisit = () => {
	const KEY = "pk-visit-tracked";
	try {
		if (window.sessionStorage.getItem(KEY)) return;
		window.sessionStorage.setItem(KEY, "1");
	} catch (e) {
		// No storage: we may count a reload twice, which is acceptable.
	}
	const source = getSource();
	track(`visit from: ${sourceLabel(source)}`, {
		location: window.location.pathname,
	});
};

let initialised = false;

export const initClickTracking = () => {
	if (initialised || typeof document === "undefined") return;
	initialised = true;

	trackPageview();
	trackVisit();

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
				url: loggableUrl(url.href),
			});
		},
		true
	);
};

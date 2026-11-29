import INFO from "./data/user";

/**
 * Opens the visitor's email app. The address is assembled only here, at the
 * moment of the tap, so it never sits in the page for crawlers to collect.
 */
export const openEmail = () => {
	const [user, domain] = INFO.contact.email;
	window.location.href = `mailto:${user}@${domain}`;
};

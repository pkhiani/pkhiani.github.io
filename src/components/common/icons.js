import {
	faGithub,
	faInstagram,
	faLinkedin,
	faMedium,
	faSpotify,
	faTiktok,
	faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { faEnvelope, faGlobe, faStore } from "@fortawesome/free-solid-svg-icons";

// Font Awesome 6.4.0 has no X logo, so it is defined here (FA's faXTwitter path)
export const faXTwitter = {
	prefix: "fab",
	iconName: "x-twitter",
	icon: [
		512,
		512,
		[],
		"e61b",
		"M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z",
	],
};

// Names usable as `icon` in src/data/user.js
const ICONS = {
	github: faGithub,
	instagram: faInstagram,
	linkedin: faLinkedin,
	medium: faMedium,
	spotify: faSpotify,
	tiktok: faTiktok,
	youtube: faYoutube,
	x: faXTwitter,
	twitter: faXTwitter,
	mail: faEnvelope,
	web: faGlobe,
	store: faStore,
};

export const iconFor = (name) => ICONS[name] || faGlobe;

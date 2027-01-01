import React, { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faArrowUpFromBracket,
	faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import INFO from "../data/user";
import SEO from "../data/seo";
import { iconFor } from "../components/common/icons";
import Reveal from "../components/common/reveal";
import { bounce } from "../components/common/bounce";
import CatScene from "../components/homepage/catScene";
import { track, trackProps } from "../analytics";
import { openEmail } from "../contact";

import "./styles/links.css";

const LOCATION = "links page";

// Links shared from here are tagged so Umami can show how many visits they bring
const SHARE_URL = `${INFO.main.url}/?utm_source=share`;

const LinkButton = ({ item, order }) => {
	const {
		label,
		sublabel,
		url,
		logo,
		icon,
		primary,
		gapBefore,
		email,
		compact,
		half,
	} = item;
	const className = [
		"links-btn",
		primary && "links-btn--primary",
		compact && "links-btn--compact",
	]
		.filter(Boolean)
		.join(" ");
	const content = (
		<React.Fragment>
			<span className="links-btn-media" aria-hidden="true">
				{logo ? (
					<img src={logo} alt="" />
				) : (
					<FontAwesomeIcon icon={iconFor(icon)} />
				)}
			</span>
			<span className="links-btn-text">
				<span className="links-btn-label">{label}</span>
				{sublabel && (
					<span className="links-btn-sublabel">{sublabel}</span>
				)}
			</span>
			<FontAwesomeIcon
				className="links-btn-chevron"
				icon={faChevronRight}
				aria-hidden="true"
			/>
		</React.Fragment>
	);

	const Wrapper = half ? "div" : "li";
	return (
		<Wrapper
			className={!half && gapBefore ? "links-gap" : undefined}
			style={half ? undefined : { "--order": order }}
		>
			{email ? (
				<button
					type="button"
					className={className}
					onClick={openEmail}
					{...trackProps(label, { location: LOCATION, url: "mailto:" })}
				>
					{content}
				</button>
			) : (
				<a
					className={className}
					href={url}
					{...trackProps(label, { location: LOCATION, url })}
				>
					{content}
				</a>
			)}
		</Wrapper>
	);
};

// Two consecutive items marked `half` share one row
const toRows = (items) => {
	const rows = [];
	items.forEach((item) => {
		const last = rows[rows.length - 1];
		if (item.half && Array.isArray(last) && last.length === 1) last.push(item);
		else rows.push(item.half ? [item] : item);
	});
	return rows;
};

const Links = () => {
	const { bio, offer, items, socials } = INFO.links;
	const home = SEO.find((item) => item.page === "home");
	const [toast, setToast] = useState("");
	const toastTimer = useRef(null);
	const avatarRef = useRef(null);

	// A small bounce when the photo is tapped
	const bounceAvatar = () => {
		track("easter egg: photo tapped", { location: LOCATION });
		bounce(avatarRef.current);
	};

	const flash = (message) => {
		setToast(message);
		window.clearTimeout(toastTimer.current);
		toastTimer.current = window.setTimeout(() => setToast(""), 2200);
	};

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(SHARE_URL);
			flash("Link copied");
		} catch (e) {
			flash("Couldn't copy the link");
		}
	};

	const share = async () => {
		track("share: tapped", { location: LOCATION });
		if (!navigator.share) {
			copyLink();
			return;
		}
		try {
			await navigator.share({
				title: INFO.main.fullName,
				text: bio,
				url: SHARE_URL,
			});
		} catch (e) {
			// Closing the share sheet is not an error; anything else, copy instead.
			if (e && e.name !== "AbortError") copyLink();
		}
	};

	useEffect(() => {
		window.scrollTo(0, 0);
		// Paint the page behind the status bar and overscroll area too
		document.documentElement.classList.add("links-active");
		const meta = document.querySelector('meta[name="theme-color"]');
		const previous = meta && meta.getAttribute("content");
		if (meta) meta.setAttribute("content", "#d9d3fc");
		return () => {
			window.clearTimeout(toastTimer.current);
			document.documentElement.classList.remove("links-active");
			if (meta && previous) meta.setAttribute("content", previous);
		};
	}, []);

	return (
		<React.Fragment>
			<Helmet>
				<title>{home.title}</title>
				<meta name="description" content={home.description} />
			</Helmet>

			<main className="links-page">
				<div className="links-drift" aria-hidden="true" />
				<button
					type="button"
					className="links-share"
					onClick={share}
					aria-label="Share this page"
				>
					<FontAwesomeIcon icon={faArrowUpFromBracket} />
				</button>
				<div className="links-toast" role="status" aria-live="polite">
					{toast}
				</div>
				<div className="links-inner">
					<header className="links-header hero-enter">
						<button
							type="button"
							className="links-avatar-btn"
							onClick={bounceAvatar}
						>
							<img
								ref={avatarRef}
								className="links-avatar"
								src={INFO.main.logo.replace(/^\.\./, "")}
								alt={INFO.main.fullName}
								width="96"
								height="96"
							/>
						</button>
						<h1 className="links-name">{INFO.main.fullName}</h1>
						<p className="links-bio">{bio}</p>

						<ul className="links-socials">
							{socials.map((s) => (
								<li key={s.label}>
									<a
										href={s.url}
										aria-label={s.label}
										{...trackProps(s.label, {
											location: `${LOCATION} icons`,
											url: s.url,
										})}
									>
										<FontAwesomeIcon icon={iconFor(s.icon)} />
									</a>
								</li>
							))}
						</ul>
					</header>

					<ul className="links-list">
						{toRows(items).map((row, index) =>
							Array.isArray(row) ? (
								<li
									key={row[0].label}
									style={{ "--order": index }}
									className={
										row[0].gapBefore
											? "links-pair links-gap"
											: "links-pair"
									}
								>
									{row.map((item) => (
										<LinkButton key={item.label} item={item} />
									))}
								</li>
							) : (
								<LinkButton key={row.label} item={row} order={index} />
							)
						)}
					</ul>

					<Reveal className="links-offer">
						<h2 className="links-offer-title">{offer.title}</h2>
						<p className="links-offer-text">{offer.text}</p>
						<a
							className="links-offer-link"
							href={INFO.socials.linkedin}
							{...trackProps("Work with me (LinkedIn)", {
								location: `${LOCATION} offer`,
								url: INFO.socials.linkedin,
							})}
						>
							<FontAwesomeIcon icon={iconFor("linkedin")} aria-hidden="true" />
							{offer.linkText}
						</a>
					</Reveal>

					{/* Easter egg, well below the fold: scroll down to find the snoring cat */}
					<Reveal className="links-cat">
						<CatScene lazy location={LOCATION} />
					</Reveal>
				</div>
			</main>
		</React.Fragment>
	);
};

export default Links;

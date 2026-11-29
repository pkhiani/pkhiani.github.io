import React, { useEffect } from "react";
import { Helmet } from "react-helmet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

import INFO from "../data/user";
import { iconFor } from "../components/common/icons";
import { trackProps } from "../analytics";

import "./styles/links.css";

const LOCATION = "links page";

const LinkButton = ({ item }) => {
	const { label, sublabel, url, logo, icon, primary } = item;
	return (
		<li>
			<a
				className={primary ? "links-btn links-btn--primary" : "links-btn"}
				href={url}
				{...trackProps(label, { location: LOCATION, url })}
			>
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
			</a>
		</li>
	);
};

const Links = () => {
	const { bio, items, socials } = INFO.links;

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<React.Fragment>
			<Helmet>
				<title>{`${INFO.main.fullName} | Links`}</title>
				<meta name="description" content={bio} />
				<link rel="canonical" href={`${INFO.main.url}/links`} />
				<meta property="og:url" content={`${INFO.main.url}/links`} />
			</Helmet>

			<main className="links-page">
				<div className="links-inner">
					<header className="links-header hero-enter">
						<img
							className="links-avatar"
							src={INFO.main.logo.replace(/^\.\./, "")}
							alt={INFO.main.fullName}
							width="96"
							height="96"
						/>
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

					<ul className="links-list hero-enter hero-enter--2">
						{items.map((item) => (
							<LinkButton key={item.label} item={item} />
						))}
					</ul>

					<footer className="links-footer">
						© {new Date().getFullYear()} {INFO.main.fullName}
					</footer>
				</div>
			</main>
		</React.Fragment>
	);
};

export default Links;

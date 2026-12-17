import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faGithub,
	faMedium,
	faLinkedin,
	faSpotify,
	faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

import Logo from "../components/common/logo";
import Footer from "../components/common/footer";
import Works from "../components/homepage/works";
import Services from "../components/homepage/services";
import AllProjects from "../components/projects/allProjects";
import SleepyCat from "../components/homepage/sleepyCat";
import Reveal from "../components/common/reveal";

import { faXTwitter, iconFor } from "../components/common/icons";
import { trackProps } from "../analytics";

import INFO from "../data/user";
import SEO from "../data/seo";

import "./styles/homepage.css";


const Homepage = () => {
	const [stayLogo, setStayLogo] = useState(false);
	const [logoSize, setLogoSize] = useState(80);
	const [oldLogoSize, setOldLogoSize] = useState(80);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		const handleScroll = () => {
			let scroll = Math.round(window.pageYOffset, 2);

			let newLogoSize = 80 - (scroll * 4) / 10;

			if (newLogoSize < oldLogoSize) {
				if (newLogoSize > 40) {
					setLogoSize(newLogoSize);
					setOldLogoSize(newLogoSize);
					setStayLogo(false);
				} else {
					setStayLogo(true);
				}
			} else {
				setLogoSize(newLogoSize);
				setStayLogo(false);
			}
		};

		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, [logoSize, oldLogoSize]);

	const currentSEO = SEO.find((item) => item.page === "home");

	const logoStyle = {
		display: "flex",
		position: stayLogo ? "fixed" : "relative",
		top: stayLogo ? "3vh" : "auto",
		zIndex: 999,
		border: stayLogo ? "1px solid white" : "none",
		borderRadius: stayLogo ? "50%" : "none",
		boxShadow: stayLogo ? "0px 4px 10px rgba(0, 0, 0, 0.25)" : "none",
	};

	return (
		<React.Fragment>
			<Helmet>
				<title>{currentSEO.title}</title>
				<meta name="description" content={currentSEO.description} />
				<meta
					name="keywords"
					content={currentSEO.keywords.join(", ")}
				/>
			</Helmet>

			<div className="page-content">
				<div className="content-wrapper">
					<div className="homepage-logo-container">
						<div style={logoStyle}>
							<Logo width={logoSize} link={false} />
						</div>
					</div>

					<div className="homepage-container">
						<div className="homepage-first-area">
							<div className="homepage-first-area-left-side">
								<h1 className="title homepage-title hero-enter">
									{INFO.homepage.title}
								</h1>

								<div className="subtitle homepage-subtitle hero-enter hero-enter--2">
									{INFO.homepage.description}
								</div>
							</div>

							<div className="homepage-first-area-right-side">
								<div className="homepage-image-container hero-enter hero-enter--image">
									<SleepyCat />
								</div>
							</div>
						</div>

						<div className="homepage-socials hero-enter hero-enter--3">
							<a
								href={INFO.socials.medium}
								target="_blank"
								rel="noreferrer"
								aria-label="Medium"
								{...trackProps("Medium", {
									location: "homepage socials",
									url: INFO.socials.medium,
								})}
							>
								<FontAwesomeIcon
									icon={faMedium}
									className="homepage-social-icon"
								/>
							</a>
							<a
								href={INFO.socials.spotify}
								target="_blank"
								rel="noreferrer"
								aria-label="Spotify"
								{...trackProps("Spotify", {
									location: "homepage socials",
									url: INFO.socials.spotify,
								})}
							>
								<FontAwesomeIcon
									icon={faSpotify}
									className="homepage-social-icon"
								/>
							</a>
							<a
								href={INFO.socials.twitter}
								target="_blank"
								rel="noreferrer"
								aria-label="X"
								{...trackProps("X", {
									location: "homepage socials",
									url: INFO.socials.twitter,
								})}
							>
								<FontAwesomeIcon
									icon={faXTwitter}
									className="homepage-social-icon"
								/>
							</a>
							<a
								href={INFO.socials.linkedin}
								target="_blank"
								rel="noreferrer"
								aria-label="LinkedIn"
								{...trackProps("LinkedIn", {
									location: "homepage socials",
									url: INFO.socials.linkedin,
								})}
							>
								<FontAwesomeIcon
									icon={faLinkedin}
									className="homepage-social-icon"
								/>
							</a>
							<a
								href={INFO.socials.github}
								target="_blank"
								rel="noreferrer"
								aria-label="GitHub"
								{...trackProps("GitHub", {
									location: "homepage socials",
									url: INFO.socials.github,
								})}
							>
								<FontAwesomeIcon
									icon={faGithub}
									className="homepage-social-icon"
								/>
							</a>
							<a
								href={INFO.socials.youtube}
								target="_blank"
								rel="noreferrer"
								aria-label="YouTube"
								{...trackProps("YouTube", {
									location: "homepage socials",
									url: INFO.socials.youtube,
								})}
							>
								<FontAwesomeIcon
									icon={faYoutube}
									className="homepage-social-icon"
								/>
							</a>
						</div>

						<div className="homepage-links hero-enter hero-enter--3">
							{INFO.homepage.links.map((link) => {
								const url = INFO.socials[link.social];
								return (
									<a
										key={link.label}
										className="homepage-link-card"
										href={url}
										target="_blank"
										rel="noreferrer"
										{...trackProps(link.label, {
											location: "homepage links",
											url,
										})}
									>
										<span className="homepage-link-card-icon" aria-hidden="true">
											<FontAwesomeIcon icon={iconFor(link.icon)} />
										</span>
										<span className="homepage-link-card-text">
											<span className="homepage-link-card-label">
												{link.label}
											</span>
											<span className="homepage-link-card-sublabel">
												{link.sublabel}
											</span>
										</span>
										<FontAwesomeIcon
											className="homepage-link-card-chevron"
											icon={faChevronRight}
											aria-hidden="true"
										/>
									</a>
								);
							})}
						</div>

						<div className="homepage-services">
							<Reveal>
								<Services />
							</Reveal>
						</div>

						<div className="homepage-projects">
							<Reveal>
								<h2 className="homepage-section-title section-title-line">
									{INFO.projectsTitle}
								</h2>
							</Reveal>
							<AllProjects />
						</div>

						<div className="homepage-after-title">
							{/* <div className="homepage-articles">
								{myArticles.map((article, index) => (
									<div
										className="homepage-article"
										key={(index + 1).toString()}
									>
										<Article
											key={(index + 1).toString()}
											date={article().date}
											title={article().title}
											description={article().description}
											link={"/article/" + (index + 1)}
										/>
									</div>
								))}
							</div> */}

							<div className="homepage-works">
								<Reveal>
									<Works />
								</Reveal>
							</div>
						</div>

						<div className="page-footer">
							<Footer />
						</div>
					</div>
				</div>
			</div>
		</React.Fragment>
	);
};

export default Homepage;

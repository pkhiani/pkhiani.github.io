import React from "react";

import INFO from "../../data/user";
import { trackProps } from "../../analytics";

import "./styles/services.css";

const Services = () => {
	const { title, description, steps, cta } = INFO.services;

	return (
		<div className="services">
			<h2 className="services-title section-title-line">{title}</h2>
			<div className="services-description">{description}</div>

			<div className="services-steps">
				{steps.map((step, index) => (
					<div
						className="services-step reveal-child"
						key={step.title}
						style={{ "--reveal-delay": `${150 + index * 80}ms` }}
					>
						<div className="services-step-number">
							{`0${index + 1}`}
						</div>
						<h3 className="services-step-title">{step.title}</h3>
						<div className="services-step-description">
							{step.description}
						</div>
					</div>
				))}
			</div>

			<div className="services-cta">
				<div className="services-cta-text">{cta.text}</div>
				<a
					className="services-cta-link"
					href={INFO.socials.linkedin}
					target="_blank"
					rel="noreferrer"
					{...trackProps("Work with me (LinkedIn)", {
						location: "homepage services",
						url: INFO.socials.linkedin,
					})}
				>
					{cta.linkText}
				</a>
			</div>
		</div>
	);
};

export default Services;

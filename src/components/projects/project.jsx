import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink } from "@fortawesome/free-solid-svg-icons";

import { trackProps } from "../../analytics";

import "./styles/project.css";

const Project = (props) => {
	const { logo, title, description, linkText, link, logoStyle } = props;

	return (
		<React.Fragment>
			<div className="project">
				<a
					href={link}
					target="_blank"
					rel="noreferrer"
					{...trackProps(title, { location: "homepage projects", url: link })}
				>
					<div className="project-container">
						<div className="project-logo" style={logoStyle}>
							<img src={logo} alt={`${title} logo`} />
						</div>
						<h3 className="project-title">{title}</h3>
						<div className="project-description">{description}</div>
						<div className="project-link">
							<div className="project-link-icon">
								<FontAwesomeIcon icon={faLink} />
							</div>

							<div className="project-link-text">{linkText}</div>
						</div>
					</div>
				</a>
			</div>
		</React.Fragment>
	);
};

export default Project;

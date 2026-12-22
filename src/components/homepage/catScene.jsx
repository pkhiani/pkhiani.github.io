import React, { useState } from "react";

import SleepyCat from "./sleepyCat";
import { track } from "../../analytics";

import "./styles/catScene.css";

/**
 * The Bitmoji hushing visitors next to the snoring cat. Three quick taps wake
 * the cat, who winks. Used on both the phone page and the desktop home page;
 * the parent sets the size and needs position: relative.
 */
const CatScene = ({ location, lazy }) => {
	const [awake, setAwake] = useState(false);

	return (
		<React.Fragment>
			<span
				className="cat-bubble reveal-child"
				style={{ "--reveal-delay": "600ms" }}
			>
				<span
					key={awake ? "awake" : "asleep"}
					className="cat-bubble-line"
					aria-live="polite"
				>
					{awake ? "Now you've done it" : "Shh, he's sleeping"}
				</span>
			</span>
			<SleepyCat
				lazy={lazy}
				alwaysAnimate
				wakeable
				blinking
				onWakeChange={(isAwake) => {
					setAwake(isAwake);
					if (isAwake) track("easter egg: cat woken", { location });
				}}
				onPoke={() => track("easter egg: cat poked", { location })}
			/>
		</React.Fragment>
	);
};

export default CatScene;

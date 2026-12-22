/** A small bounce, used when a profile photo is tapped or clicked. */
export const bounce = (node) => {
	if (!node || !node.animate) return;
	node.animate(
		[
			{ transform: "scale(1)" },
			{ transform: "scale(0.95)", offset: 0.2 },
			{ transform: "scale(1.05)", offset: 0.5 },
			{ transform: "scale(0.99)", offset: 0.78 },
			{ transform: "scale(1)" },
		],
		{ duration: 420, easing: "ease-out" }
	);
};

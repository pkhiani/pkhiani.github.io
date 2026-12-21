import React, { useEffect, useRef, useState } from "react";

const SLEEPING_SRC = "laptop-cat-sleeping-tabby.png"; // illustration without the Zs
const FALLBACK_SRC = "laptop-cat-tabby.png"; // original, Zs drawn in

const ALT =
	"Illustration of Pavan Khiani at a desk with a cat sleeping on his laptop";

const TAPS_TO_WAKE = 3;
const TAP_WINDOW = 2500; // ms between taps before the count starts over
const AWAKE_FOR = 3600; // ms

/**
 * Open eyes laid over the closed ones. Coordinates are pixels of the 800x800
 * illustration; the fur-coloured strokes hide the sleeping eye lines.
 */
const OpenEyes = ({ open }) => (
	<svg
		className={`sleepy-cat-eyes${open ? " is-open" : ""}`}
		viewBox="0 0 800 800"
		aria-hidden="true"
	>
		<g fill="none" strokeLinecap="round" strokeWidth="6">
			<path d="M514.5 430 Q527 420.5 540.5 427.5" stroke="#9f8063" />
			<path d="M556.5 423 Q561 416 568 417" stroke="#9f8163" />
		</g>
		<g stroke="#35160a" strokeWidth="2">
			<ellipse cx="527" cy="425" rx="9.5" ry="8" fill="#e6d25a" />
			<ellipse cx="561.5" cy="418" rx="6.5" ry="7.2" fill="#e6d25a" />
		</g>
		<ellipse cx="528.5" cy="425.5" rx="4.6" ry="6" fill="#1d0f08" />
		<ellipse cx="562.5" cy="418.5" rx="3.6" ry="5.2" fill="#1d0f08" />
		<circle cx="530.3" cy="422.8" r="1.6" fill="white" />
		<circle cx="563.8" cy="416" r="1.3" fill="white" />
	</svg>
);

function webglAvailable() {
	try {
		const canvas = document.createElement("canvas");
		return !!(
			window.WebGLRenderingContext &&
			(canvas.getContext("webgl2") || canvas.getContext("webgl"))
		);
	} catch (e) {
		return false;
	}
}

/**
 * The hero illustration. Its "Zzz" are drawn live with three.js (loaded
 * lazily once the page is idle), and poking the cat pops them.
 * Without WebGL it falls back to the original image with the Zs baked in.
 */
const SleepyCat = ({
	lazy = false,
	alwaysAnimate = false,
	wakeable = false, // three quick taps open his eyes for a moment
	onPoke,
	onWakeChange,
}) => {
	const [awake, setAwake] = useState(false);
	const taps = useRef({ count: 0, last: 0 });
	const sleepTimer = useRef(null);

	const wrapperRef = useRef(null);
	const canvasRef = useRef(null);
	const sceneRef = useRef(null);
	const [mode, setMode] = useState("pending"); // pending | live | fallback

	useEffect(() => {
		if (!webglAvailable()) {
			setMode("fallback");
			return undefined;
		}

		let cancelled = false;
		let observer;
		let resizeObserver;
		// The Zs are a small, gentle loop, so the phone links page keeps them
		// moving (and pokeable) even when the phone has Reduce Motion turned on.
		const reducedMotion =
			!alwaysAnimate &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		const load = () =>
			import("./sleepyCatScene").then(({ default: create }) => {
				if (cancelled || !canvasRef.current) return;
				let scene;
				try {
					scene = create(canvasRef.current, { reducedMotion });
				} catch (e) {
					setMode("fallback");
					return;
				}
				sceneRef.current = scene;
				setMode("live");

				// Only animate while the illustration is on screen.
				observer = new IntersectionObserver(([entry]) => {
					if (entry.isIntersecting && !document.hidden) scene.start();
					else scene.stop();
				});
				observer.observe(wrapperRef.current);

				resizeObserver = new ResizeObserver(() => scene.resize());
				resizeObserver.observe(canvasRef.current);
			});

		const onVisibility = () => {
			const scene = sceneRef.current;
			if (!scene) return;
			if (document.hidden) scene.stop();
			else scene.start();
		};
		document.addEventListener("visibilitychange", onVisibility);

		const idle =
			window.requestIdleCallback || ((cb) => window.setTimeout(cb, 300));
		const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
		let handle;
		let lazyObserver;
		const begin = () => {
			handle = idle(() => {
				load().catch(() => !cancelled && setMode("fallback"));
			});
		};

		// With `lazy`, wait until the cat is close to the screen before loading
		// the 3D code (used where the cat sits far below the fold).
		if (lazy && "IntersectionObserver" in window) {
			lazyObserver = new IntersectionObserver(
				([entry]) => {
					if (!entry.isIntersecting) return;
					lazyObserver.disconnect();
					begin();
				},
				{ rootMargin: "0px" }
			);
			lazyObserver.observe(wrapperRef.current);
		} else {
			begin();
		}

		return () => {
			cancelled = true;
			if (lazyObserver) lazyObserver.disconnect();
			if (handle !== undefined) cancelIdle(handle);
			document.removeEventListener("visibilitychange", onVisibility);
			if (observer) observer.disconnect();
			if (resizeObserver) resizeObserver.disconnect();
			if (sceneRef.current) sceneRef.current.dispose();
			sceneRef.current = null;
		};
	}, [lazy, alwaysAnimate]);

	useEffect(() => () => window.clearTimeout(sleepTimer.current), []);

	const wake = () => {
		taps.current.count = 0;
		// Zs return about a second after his eyes close again
		if (sceneRef.current) sceneRef.current.poke(AWAKE_FOR / 1000 + 1);
		setAwake(true);
		if (onWakeChange) onWakeChange(true);
		sleepTimer.current = window.setTimeout(() => {
			setAwake(false);
			if (onWakeChange) onWakeChange(false);
		}, AWAKE_FOR);
	};

	const poke = () => {
		if (awake) return;
		if (onPoke) onPoke();
		const now = Date.now();
		const t = taps.current;
		t.count = now - t.last < TAP_WINDOW ? t.count + 1 : 1;
		t.last = now;
		if (wakeable && t.count >= TAPS_TO_WAKE) wake();
		else if (sceneRef.current) sceneRef.current.poke();
	};

	return (
		<div className="homepage-image-wrapper sleepy-cat" ref={wrapperRef}>
			<img
				src={mode === "fallback" ? FALLBACK_SRC : SLEEPING_SRC}
				alt={ALT}
				className="homepage-image"
			/>
			{wakeable && <OpenEyes open={awake} />}
			{mode !== "fallback" && (
				<canvas
					ref={canvasRef}
					className={`sleepy-cat-canvas${
						mode === "live" ? " is-live" : ""
					}`}
					aria-hidden="true"
				/>
			)}
			{mode === "live" && (
				<button
					type="button"
					className="sleepy-cat-poke"
					aria-label="Poke the sleeping cat"
					onClick={poke}
				/>
			)}
		</div>
	);
};

export default SleepyCat;

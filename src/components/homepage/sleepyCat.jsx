import React, { useEffect, useRef, useState } from "react";

const SLEEPING_SRC = "laptop-cat-sleeping-tabby.png"; // illustration without the Zs
const FALLBACK_SRC = "laptop-cat-tabby.png"; // original, Zs drawn in

const ALT =
	"Illustration of Pavan Khiani at a desk with a cat sleeping on his laptop";

const TAPS_TO_WAKE = 3;
const TAP_WINDOW = 2500; // ms between taps before the count starts over
const AWAKE_FOR = 3600; // ms

/**
 * One open eye laid over the closed one; the other stays shut, so he winks.
 * Coordinates are pixels of the 800x800 illustration; the fur-coloured
 * strokes hide the sleeping eye line.
 */
const WinkingEye = ({ open }) => (
	<svg
		className={`sleepy-cat-eyes${open ? " is-open" : ""}`}
		viewBox="0 0 800 800"
		aria-hidden="true"
	>
		<g fill="none" strokeLinecap="round" strokeWidth="5">
			<path d="M516 429.2 Q527 420.5 540 427.3" stroke="#9f8063" />
			{/* the end of the left eye line sits on a darker stripe */}
			<path d="M514.8 430 L516 429.2" stroke="#8a6b52" strokeWidth="4" />
		</g>
		<ellipse cx="528" cy="426" rx="5" ry="6" fill="#2b140b" />
		<circle cx="529.8" cy="423.6" r="1.9" fill="white" />
	</svg>
);

/**
 * The Bitmoji's eyes, redrawn over the illustration so they can blink and
 * glance at the cat. `watching` keeps them on the cat (while he is awake).
 */
const BitmojiEyes = ({ watching }) => (
	<svg
		className={`bitmoji-eyes${watching ? " is-watching" : ""}`}
		viewBox="0 0 800 800"
		aria-hidden="true"
	>
		<clipPath id="bitmoji-eye-left">
			<path d="M119.5 287 Q128 274.5 145 273.8 Q153 276 157 282 Q147 293.5 136 295 Q125 293.5 119.5 287Z" />
		</clipPath>
		<g clipPath="url(#bitmoji-eye-left)">
			<path d="M119.5 287 Q128 274.5 145 273.8 Q153 276 157 282 Q147 293.5 136 295 Q125 293.5 119.5 287Z" fill="white" />
			<g className="bitmoji-iris">
				<circle cx="138.3" cy="281.3" r="8.9" fill="#8a512b" />
				<circle cx="138.3" cy="281.8" r="4.6" fill="black" />
				<circle cx="136" cy="278.3" r="3" fill="white" />
			</g>
		</g>
		<clipPath id="bitmoji-eye-right">
			<path d="M184.3 276 Q192 262.3 207 261.6 Q215.5 263 220.8 268 Q210 281.5 200 282.8 Q190 282 184.3 276Z" />
		</clipPath>
		<g clipPath="url(#bitmoji-eye-right)">
			<path d="M184.3 276 Q192 262.3 207 261.6 Q215.5 263 220.8 268 Q210 281.5 200 282.8 Q190 282 184.3 276Z" fill="white" />
			<g className="bitmoji-iris">
				<circle cx="201" cy="269.3" r="8.9" fill="#8a512b" />
				<circle cx="201" cy="269.8" r="4.6" fill="black" />
				<circle cx="198.6" cy="266.4" r="3" fill="white" />
			</g>
		</g>
		{/* closed eyes, shown for a blink: skin over the whole eye, then a lash line */}
		<g className="bitmoji-lids" strokeLinecap="round" strokeLinejoin="round">
			<g fill="#b98865" stroke="#b98865" strokeWidth="7">
				<path d="M119.5 287 Q128 274.5 145 273.8 Q153 276 157 282 Q147 293.5 136 295 Q125 293.5 119.5 287Z" />
				<path d="M184.3 276 Q192 262.3 207 261.6 Q215.5 263 220.8 268 Q210 281.5 200 282.8 Q190 282 184.3 276Z" />
			</g>
			<g fill="none" stroke="black" strokeWidth="3.4">
				<path d="M118.5 286.5 Q136 296 158 282.5" />
				<path d="M183 276 Q200 284.5 222 268.5" />
			</g>
		</g>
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
	wakeable = false, // three quick taps and he winks for a moment
	blinking = false, // the Bitmoji blinks and glances at the cat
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
			{blinking && <BitmojiEyes watching={awake} />}
			{wakeable && <WinkingEye open={awake} />}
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

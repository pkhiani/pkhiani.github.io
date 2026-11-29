import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ReactGA from "react-ga4";

import Homepage from "./pages/homepage";
import Links from "./pages/links";
import Notfound from "./pages/404";

import { TRACKING_ID } from "./data/tracking";
import { initClickTracking } from "./analytics";
import "./app.css";

// Phones get the link-in-bio page as the home page; everything else gets
// the full site. The check runs synchronously so there is no flash.
const MOBILE_QUERY = "(max-width: 768px)";

const useIsMobile = () => {
	const [isMobile, setIsMobile] = useState(
		() => window.matchMedia(MOBILE_QUERY).matches
	);
	useEffect(() => {
		const mq = window.matchMedia(MOBILE_QUERY);
		const onChange = (e) => setIsMobile(e.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);
	return isMobile;
};

const Home = () => (useIsMobile() ? <Links /> : <Homepage />);

function App() {
	useEffect(() => {
		initClickTracking();
		if (TRACKING_ID !== "") {
			ReactGA.initialize(TRACKING_ID);
		}
	}, []);

	return (
		<div className="App">
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/links" element={<Navigate to="/" replace />} />
				<Route path="*" element={<Notfound />} />
			</Routes>
		</div>
	);
}

export default App;

import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import ReactGA from "react-ga4";

import Homepage from "./pages/homepage";
import Links from "./pages/links";
import Notfound from "./pages/404";

import { TRACKING_ID } from "./data/tracking";
import { initClickTracking } from "./analytics";
import "./app.css";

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
				<Route path="/" element={<Homepage />} />
				<Route path="/links" element={<Links />} />
				<Route path="*" element={<Notfound />} />
			</Routes>
		</div>
	);
}

export default App;

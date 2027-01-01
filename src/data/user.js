const INFO = {
	main: {
		title: "Pavan",
		name: "Pavan",
		fullName: "Pavan Khiani",
		url: "https://pavankhiani.xyz",
		logo: "../Pavan Icon.png",
		expertise: [
			"Product management",
			"Building monetizable products",
			"Product strategy",
			"Pricing and monetization",
			"MVP development",
			"AI-assisted development (vibe coding)",
			"Creator economy",
		],
	},

	// Email is stored in two parts and only put together when someone taps an
	// email button, so the full address never appears in the page or its code
	// (where spam crawlers look for it).
	contact: {
		email: ["pavan.khiani", "gmail.com"],
		// What the visitor's email app opens with when they tap "Work with me" /
		// "Email me". They can edit it before sending; the [brackets] are
		// prompts for them to fill in.
		subject: "Interested in working together",
		body: [
			"Hi Pavan,",
			"",
			"I found you through your website and I'd love to chat about working together.",
			"",
			"A little about me and what I have in mind:",
			"[Who you are and what you do]",
			"[The idea, product or problem you're working on]",
			"",
			"Happy to jump on a quick call if it sounds like a fit.",
			"",
			"Thanks,",
			"[Your name]",
		],
	},

	socials: {
		github: "https://github.com/pkhiani",
		linkedin: "https://linkedin.com/in/pavan-khiani",
		twitter: "https://x.com/pavan_khi",
		medium: "https://pkhiani.medium.com/",
		spotify: "https://open.spotify.com/show/5dlhqXHwdjDkiuOOvhcRa5?si=3063c552d402433f",
		youtube: "https://youtube.com/@pavankhiani",
	},

	homepage: {
		title: "I help experts and creators build products people pay for.",
		description:
			"Anyone can vibe code an app now. Knowing what to build, and how to make money from it, is still the hard part. I'm a product manager who has launched my own AI tools and apps, and I work with experts and creators who already have knowledge, clients, or an audience and want to turn that into a paid product.",
	},

	services: {
		title: "Turn what you know into a paid product",
		description:
			"You bring the expertise. Here's what you get from working with me.",
		// Each step reads as something the client receives
		steps: [
			{
				title: "Find the product",
				description:
					"You get a tested product idea, a clear offer, and a pricing model, all settled before any code is written.",
			},
			{
				title: "Build it fast",
				description:
					"You get a working MVP in weeks, not quarters: an AI tool, web app, mobile app, or paid platform.",
			},
			{
				title: "Launch & monetize",
				description:
					"You get a live product with payments, subscriptions, onboarding, and analytics set up, plus a plan for what to improve next.",
			},
		],
		// Sits directly above the LinkedIn link
		offer: {
			title: "Work with me",
			text:
				"If you're an expert or creator with knowledge, clients, or an audience, I'll work with you to turn it into a paid product. We start by validating demand, defining the offer, and choosing how to charge for it. Then I build an MVP in weeks and launch it with payments, subscriptions, onboarding, and analytics.",
			linkText: "Message me on LinkedIn",
			emailText: "or email me",
		},
		why: {
			title: "Why AI alone isn't enough",
			text:
				"AI coding tools will build whatever you ask for. But they don't know your audience, your market, or what people will actually pay for, and they rarely push back when the idea or the business model is wrong. Their direction is only as good as the context you give them. That's the part I bring: product judgment plus the speed of building with AI.",
		},
	},

	// Link-in-bio page, shown as the home page on phones (replaces Linktree).
	// Order here is the order on the page. Every click is tracked in Umami
	// as an event named "link: <label>". To add a link, copy a line.
	// Optional fields: sublabel (small grey text), logo (image in /public),
	// icon (one of: linkedin, x, github, medium, spotify, instagram,
	// youtube, tiktok, mail, web, store), primary: true (dark highlighted
	// button), gapBefore: true (a little extra space above, to group links),
	// email: true (opens an email instead of a link; no url needed),
	// compact: true (a slimmer row, meant for links with no sublabel),
	// half: true (two in a row marked half share one row, side by side).
	links: {
		bio: "Product Manager building AI systems for experts & creators",
		// Short version of services.offer, below the buttons
		offer: {
			title: "Turn what you know into a paid product",
			text:
				"Have knowledge, clients, or an audience? I'll help you find the right product, build an MVP in weeks, and launch it with payments and analytics.",
			linkText: "Message me on LinkedIn",
		},
		items: [
			{
				label: "Well Earned",
				sublabel: "Earn your screen time",
				url: "https://apps.apple.com/us/app/well-earned-earn-screen-time/id6757367210",
				logo: "/well-earned-logo.png",
			},
			{
				label: "Asymmetrix",
				sublabel: "AI research to find 10x stocks",
				url: "https://asymmetrix.xyz",
				logo: "/asymmetrix-logo.png",
			},
			{
				label: "Creatorify",
				sublabel: "Marketplace for X creators & brands",
				url: "https://creatorify.io",
				logo: "/creatorify-logo.png",
			},
			{
				label: "Prosper Jobs",
				sublabel: "AI recruitment, ranked shortlists",
				url: "https://prosperjobs.io",
				logo: "/prosperjobs-logo.png",
			},
			{
				label: "VibeScores",
				sublabel: "Football score prediction league",
				url: "https://vibescores.xyz",
				logo: "/vibescores-logo.png",
			},
			{
				label: "Podcast",
				gapBefore: true,
				compact: true,
				half: true,
				url: "https://open.spotify.com/show/5dlhqXHwdjDkiuOOvhcRa5?si=3063c552d402433f",
				icon: "spotify",
			},
			{
				label: "Blogs",
				compact: true,
				half: true,
				url: "https://pkhiani.medium.com/",
				icon: "medium",
			},
			{
				label: "Work with me",
				gapBefore: true,
				compact: true,
				email: true, // opens an email to contact.email (see above)
				icon: "mail",
				primary: true,
			},
		],
		// Small icon row under the bio
		socials: [
			{ label: "X", icon: "x", url: "https://x.com/pavan_khi" },
			{ label: "LinkedIn", icon: "linkedin", url: "https://linkedin.com/in/pavan-khiani" },
			{ label: "GitHub", icon: "github", url: "https://github.com/pkhiani" },
			{ label: "YouTube", icon: "youtube", url: "https://youtube.com/@pavankhiani" },
		],
	},

	projectsTitle: "Products I've shipped",

	work: {
		title: "Experience",
		roles: [
			{
				company: "TELUS",
				role: "Product Manager",
				duration: "2024 - Present",
				logo: "./telus.svg",
			},
			{
				company: "RBC",
				role: "Product Analyst",
				duration: "2023",
				logo: "./rbc.png",
			},
			{
				company: "KPMG",
				role: "Product Owner",
				duration: "2022",
				logo: "./kpmg.png",
			},
		],
	},

	projects: [
		{
			title: "Well Earned: Earn Screen Time",
			description:
				"Live more offline",
			about:
				"iOS habit tracker and screen time blocker where users earn their screen time by completing healthy habits.",
			logo: "/well-earned-logo.png",
			linkText: "View Project",
			link: "https://apps.apple.com/us/app/well-earned-earn-screen-time/id6757367210",
		},
		{
			title: "Asymmetrix",
			description:
				"Find 10x Stocks Early",
			about:
				"AI-powered stock research that surfaces social signals and trade analysis to help investors find 10x stocks early.",
			logo: "/asymmetrix-logo.png",
			linkText: "View Project",
			link: "https://asymmetrix.xyz",
		},
		{
			title: "Creatorify",
			description: "Marketplace for X creators & brands",
			about:
				"Performance marketplace where brands discover X creators, launch campaigns, and measure the revenue they generate.",
			logo: "/creatorify-logo.png",
			linkText: "View Project",
			link: "https://creatorify.io",
		},
		{
			title: "Prosper Jobs",
			description: "AI recruitment, ranked shortlists",
			about:
				"AI recruitment platform: post a job and get a ranked shortlist of the best applicants first, instead of reading every CV.",
			logo: "/prosperjobs-logo.png",
			linkText: "View Project",
			link: "https://prosperjobs.io",
		},
		{
			title: "VibeScores",
			description: "Football score prediction league",
			about:
				"Football score prediction league: predict results across 10 competitions, climb the leaderboard and try to beat the creator.",
			logo: "/vibescores-logo.png",
			linkText: "View Project",
			link: "https://vibescores.xyz",
		},
	],
};

export default INFO;

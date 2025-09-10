const i18n = {
	en: {
		title: "Rebuild Nepal Together",
		summary:
			"19+ protesters killed. PM resigned. Institutions damaged. Army maintains peace. Government suspended. Social bans lifted. Share constructive ideas to rebuild Nepal.",
		chooseCategory: "Choose a category",
		yourIdea: "Your idea (max 500 chars)",
		simpleLanguage: "Use simple words. Be constructive.",
		optionalDetails: "Optional details",
		location: "Location (District/Province)",
		ageGroup: "Age group",
		occupation: "Occupation",
		contact: "Contact (optional)",
		priority: "Priority",
		submit: "Submit",
		privacy: "Anonymous by default. No mandatory personal info. Protected by rate limits.",
		thanks: "Thank you for your idea",
		submissionId: "Submission ID",
		shareMore: "You can submit more ideas later.",
		highContrast: "High Contrast",
		largeText: "Large Text",
		cta: "Help rebuild Nepal with your ideas. Every voice matters.",
		select: "Select",
		high: "High",
		medium: "Medium",
		low: "Low",
		cat_government: "Government & Democracy",
		cat_economy: "Economy & Employment",
		cat_justice: "Justice & Law",
		cat_education: "Education",
		cat_healthcare: "Healthcare",
		cat_infrastructure: "Infrastructure",
		cat_environment: "Environment",
		cat_social_unity: "Social Unity",
		cat_security: "Security & Safety",
		cat_innovation: "Innovation & Technology",
	},
	ne: {
		title: "सँगै नेपाल पुनर्निर्माण गरौं",
		summary:
			"१९+ प्रदर्शनकारीको मृत्यु। प्रधानमन्त्रीले राजीनामा दिए। संस्थाहरू क्षतिग्रस्त। सेना शान्ति कायम गर्दै। सरकार निलम्बित। सोशल मिडिया प्रतिबन्ध हट्यो। कृपया पुनर्निर्माणका विचार राख्नुहोस्।",
		chooseCategory: "वर्ग छनोट गर्नुहोस्",
		yourIdea: "तपाईंको सुझाव (५०० अक्षरभित्र)",
		simpleLanguage: "सरल शब्द प्रयोग गर्नुहोस्। सकारात्मक रचनात्मक बनाउनुहोस्।",
		optionalDetails: "ऐच्छिक विवरण",
		location: "स्थान (जिल्ला/प्रदेश)",
		ageGroup: "उमेर समूह",
		occupation: "पेशा",
		contact: "सम्पर्क (ऐच्छिक)",
		priority: "प्राथमिकता",
		submit: "पेश गर्नुहोस्",
		privacy: "पहिचान खुलाउन आवश्यक छैन। व्यक्तिगत सूचना अनिवार्य छैन।",
		thanks: "तपाईंको सुझावका लागि धन्यवाद",
		submissionId: "दर्ता नम्बर",
		shareMore: "अर्को समयमा थप सुझाव दिन सक्नुहुन्छ।",
		highContrast: "उच्च कन्ट्रास्ट",
		largeText: "ठूलो अक्षर",
		cta: "नेपाल पुनर्निर्माणका लागि तपाईंको विचार महत्वपूर्ण छ।",
		select: "छनोट",
		high: "उच्च",
		medium: "मध्यम",
		low: "कम",
		cat_government: "सरकार र लोकतन्त्र",
		cat_economy: "अर्थतन्त्र र रोजगारी",
		cat_justice: "न्याय र कानुन",
		cat_education: "शिक्षा",
		cat_healthcare: "स्वास्थ्य",
		cat_infrastructure: "पूर्वाधार",
		cat_environment: "वातावरण",
		cat_social_unity: "सामाजिक एकता",
		cat_security: "सुरक्षा",
		cat_innovation: "नवप्रवर्तन",
	},
};

const categories = [
	"government",
	"economy",
	"justice",
	"education",
	"healthcare",
	"infrastructure",
	"environment",
	"social_unity",
	"security",
	"innovation",
];

const state = {
	language: localStorage.getItem("lang") || "en",
	selectedCategory: null,
};

const $ = (sel) => document.querySelector(sel);

function applyI18n(lang) {
	const dict = i18n[lang] || i18n.en;
	document.querySelectorAll("[data-i18n]").forEach((el) => {
		const key = el.getAttribute("data-i18n");
		if (key && dict[key]) el.textContent = dict[key];
	});
	$("title").textContent = dict.title;
}

function setupCategoryButtons() {
	document.querySelectorAll(".cat").forEach((btn) => {
		btn.addEventListener("click", () => {
			document.querySelectorAll(".cat").forEach((b) => b.setAttribute("aria-pressed", "false"));
			btn.setAttribute("aria-pressed", "true");
			state.selectedCategory = btn.getAttribute("data-cat");
			localStorage.setItem("selectedCategory", state.selectedCategory);
		});
	});
	const savedCat = localStorage.getItem("selectedCategory");
	if (savedCat && categories.includes(savedCat)) {
		const btn = document.querySelector(`.cat[data-cat="${savedCat}"]`);
		if (btn) btn.click();
	}
}

function setupAccessibilityToggles() {
	const contrastToggle = $("#contrastToggle");
	const textScaleToggle = $("#textScaleToggle");
	if (localStorage.getItem("highContrast") === "1") {
		document.documentElement.classList.add("high-contrast");
		contrastToggle.checked = true;
	}
	if (localStorage.getItem("largeText") === "1") {
		document.documentElement.classList.add("large-text");
		textScaleToggle.checked = true;
	}
	contrastToggle.addEventListener("change", () => {
		document.documentElement.classList.toggle("high-contrast", contrastToggle.checked);
		localStorage.setItem("highContrast", contrastToggle.checked ? "1" : "0");
	});
	textScaleToggle.addEventListener("change", () => {
		document.documentElement.classList.toggle("large-text", textScaleToggle.checked);
		localStorage.setItem("largeText", textScaleToggle.checked ? "1" : "0");
	});
}

function setupLanguage() {
	const langSel = $("#lang");
	langSel.value = state.language;
	applyI18n(state.language);
	langSel.addEventListener("change", () => {
		state.language = langSel.value;
		localStorage.setItem("lang", state.language);
		applyI18n(state.language);
	});
}

function setupForm() {
	const form = $("#feedbackForm");
	const textArea = $("#text");
	const charCount = $("#charCount");
	const thankyou = $("#thankyou");
	const submissionId = $("#submissionId");
	const submitBtn = $("#submitBtn");

	// Autosave
	const savedText = localStorage.getItem("text");
	if (savedText) textArea.value = savedText;
	textArea.addEventListener("input", () => {
		localStorage.setItem("text", textArea.value);
		charCount.textContent = `${textArea.value.length}/500`;
	});
	charCount.textContent = `${textArea.value.length}/500`;

	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (!state.selectedCategory) {
			alert(state.language === "ne" ? "कृपया वर्ग छनोट गर्नुहोस्" : "Please choose a category");
			return;
		}
		if (!textArea.value.trim()) {
			textArea.focus();
			return;
		}
		submitBtn.disabled = true;
		submitBtn.textContent = state.language === "ne" ? "पेश हुँदै..." : "Submitting...";
		try {
			const payload = {
				category: state.selectedCategory,
				text: textArea.value.trim(),
				location: $("#location").value.trim(),
				ageGroup: $("#ageGroup").value || undefined,
				occupation: $("#occupation").value.trim(),
				contact: $("#contact").value.trim(),
				priority: $("#priority").value,
			};
			const res = await fetch("/api/feedback", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err?.message || `HTTP ${res.status}`);
			}
			const data = await res.json();
			localStorage.removeItem("text");
			form.classList.add("hidden");
			thankyou.classList.remove("hidden");
			submissionId.textContent = data.id;
			updateStats();
		} catch (err) {
			alert((state.language === "ne" ? "त्रुटि: " : "Error: ") + (err?.message || ""));
		} finally {
			submitBtn.disabled = false;
			submitBtn.textContent = i18n[state.language].submit;
		}
	});
}

async function updateStats() {
	try {
		const res = await fetch("/api/stats");
		if (!res.ok) return;
		const data = await res.json();
		const el = $("#stats");
		const total = document.createElement("div");
		total.textContent = `Total submissions: ${data.total}`;
		const list = document.createElement("ul");
		list.style.margin = "8px 0";
		for (const [cat, count] of Object.entries(data.byCategory)) {
			const li = document.createElement("li");
			li.textContent = `${cat}: ${count}`;
			list.appendChild(li);
		}
		el.innerHTML = "";
		el.appendChild(total);
		el.appendChild(list);
	} catch {}
}

function init() {
	setupLanguage();
	setupAccessibilityToggles();
	setupCategoryButtons();
	setupForm();
	updateStats();
}

document.addEventListener("DOMContentLoaded", init);

// Register service worker
if ('serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('/sw.js').catch(() => {});
	});
}

// Simple offline queue using localStorage
async function safeFetch(url, options) {
	try {
		return await fetch(url, options);
	} catch (e) {
		// queue
		const q = JSON.parse(localStorage.getItem('queue') || '[]');
		q.push({ url, options, ts: Date.now() });
		localStorage.setItem('queue', JSON.stringify(q));
		throw e;
	}
}

async function flushQueue() {
	const q = JSON.parse(localStorage.getItem('queue') || '[]');
	if (!q.length) return;
	const remaining = [];
	for (const item of q) {
		try {
			await fetch(item.url, item.options);
		} catch {
			remaining.push(item);
		}
	}
	localStorage.setItem('queue', JSON.stringify(remaining));
}

window.addEventListener('online', flushQueue);
flushQueue();


import express from "express";
import helmet from "helmet";
import compression from "compression";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import Loki from "lokijs";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const DATA_DIR = path.join(__dirname, "data");
const BACKUP_DIR = path.join(__dirname, "backups");
const DB_PATH = path.join(DATA_DIR, "feedback.db.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });

// Initialize database
const db = new Loki(DB_PATH, {
	autoload: true,
	autosave: true,
	autosaveInterval: 5000,
	autoloadCallback: initCollections,
});

/** @type {LokiCollection<any>} */
let feedbackCollection;

function initCollections() {
	feedbackCollection = db.getCollection("feedback");
	if (!feedbackCollection) {
		feedbackCollection = db.addCollection("feedback", {
			indices: ["category", "priority", "createdAt"],
		});
	}
}

// Validation schema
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

const FeedbackSchema = z.object({
	category: z.enum(categories as [
		"government",
		"economy",
		"justice",
		"education",
		"healthcare",
		"infrastructure",
		"environment",
		"social_unity",
		"security",
		"innovation"
	]),
	text: z.string().min(1).max(500),
	location: z.string().max(120).optional().or(z.literal("")),
	ageGroup: z.enum(["16-25", "26-35", "36-50", "50+"]).optional(),
	occupation: z
		.string()
		.max(60)
		.optional()
		.or(z.literal("")),
	contact: z
		.string()
		.max(120)
		.optional()
		.or(z.literal("")),
	priority: z.enum(["high", "medium", "low"]).default("medium"),
});

// App setup
const app = express();
app.set("trust proxy", 1);

app.use(
	helmet({
		// Keep CSP disabled for now to avoid blocking inline scripts/styles in MVP
		contentSecurityPolicy: false,
		xPoweredBy: false,
	})
);
app.use(compression());
app.use(cors());
app.use(morgan("tiny"));
app.use(express.json({ limit: "100kb" }));

// Rate limiting: 3 submissions per IP per hour
const submitLimiter = rateLimit({
	windowMs: 60 * 60 * 1000,
	max: 3,
	standardHeaders: true,
	legacyHeaders: false,
	message: {
		error: "rate_limited",
		message: "You can submit up to 3 times per hour.",
	},
});

// Static files
const publicDir = path.join(__dirname, "public");
app.use(
	express.static(publicDir, {
		maxAge: "7d",
		immutable: true,
	})
);

// Health
app.get("/api/health", (_req, res) => {
	res.json({ status: "ok" });
});

// Stats
app.get("/api/stats", (_req, res) => {
	const total = feedbackCollection?.count() ?? 0;
	const byCategory = categories.reduce((acc, c) => {
		acc[c] = feedbackCollection?.find({ category: c }).length ?? 0;
		return acc;
	}, /** @type {Record<string, number>} */ ({}));
	res.json({ total, byCategory });
});

// Submit feedback
app.post("/api/feedback", submitLimiter, (req, res) => {
	const parse = FeedbackSchema.safeParse(req.body);
	if (!parse.success) {
		return res.status(400).json({ error: "invalid_input", details: parse.error.flatten() });
	}
	const data = parse.data;
	const doc = {
		...data,
		createdAt: new Date().toISOString(),
		// Store minimal metadata for quality control
		client: {
			ip: req.ip,
			ua: req.get("user-agent") || "",
		},
	};
	const inserted = feedbackCollection.insert(doc);
	db.saveDatabase();
	res.status(201).json({ id: inserted.$loki, message: "Thank you for your feedback." });
});

// Export (protected by token)
app.get("/api/export.json", (req, res) => {
	const token = process.env.EXPORT_TOKEN;
	if (token && req.get("x-export-token") !== token) {
		return res.status(403).json({ error: "forbidden" });
	}
	const rows = feedbackCollection.find();
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	res.json(rows);
});

app.get("/api/export.csv", (req, res) => {
	const token = process.env.EXPORT_TOKEN;
	if (token && req.get("x-export-token") !== token) {
		return res.status(403).json({ error: "forbidden" });
	}
	const rows = feedbackCollection.find();
	const header = [
		"id",
		"createdAt",
		"category",
		"text",
		"location",
		"ageGroup",
		"occupation",
		"contact",
		"priority",
	];
	const csv = [
		header.join(","),
		...rows.map((r) =>
			[
				r.$loki,
				r.createdAt,
				r.category,
				JSON.stringify(r.text ?? ""),
				JSON.stringify(r.location ?? ""),
				r.ageGroup ?? "",
				JSON.stringify(r.occupation ?? ""),
				JSON.stringify(r.contact ?? ""),
				r.priority,
			].join(",")
		),
	].join("\n");
	res.setHeader("Content-Type", "text/csv; charset=utf-8");
	res.send(csv);
});

// Hourly backup
setInterval(() => {
	try {
		const timestamp = new Date()
			.toISOString()
			.replace(/[:.]/g, "-");
		const backupPath = path.join(BACKUP_DIR, `feedback-${timestamp}.json`);
		const data = feedbackCollection.find();
		fs.writeFileSync(backupPath, JSON.stringify(data, null, 2), "utf-8");
		// Keep last 200 backups max
		const files = fs
			.readdirSync(BACKUP_DIR)
			.filter((f) => f.startsWith("feedback-") && f.endsWith(".json"))
			.sort();
		if (files.length > 200) {
			for (const f of files.slice(0, files.length - 200)) {
				fs.unlinkSync(path.join(BACKUP_DIR, f));
			}
		}
	} catch (err) {
		console.error("Backup error", err);
	}
}, 60 * 60 * 1000);

// Fallback to index.html for root
app.get("/", (_req, res) => {
	res.sendFile(path.join(publicDir, "index.html"));
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(PORT, () => {
	console.log(`Server listening on http://localhost:${PORT}`);
});


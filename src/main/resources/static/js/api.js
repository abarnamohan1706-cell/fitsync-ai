/**
 * FitSync AI - Shared API Client, Demo Data Store & UI Helpers
 *
 * NOTE FOR THIS STAGE:
 * - Backend health status is fetched live from Spring Boot at GET /api/health.
 * - All fitness center records below are demonstration data stored in JavaScript
 *   (persisted only in browser sessionStorage for interactive UI preview).
 */

const FitSyncAPI = {
    async checkHealth() {
        const pill = document.getElementById("backend-status-pill");
        try {
            const response = await fetch("/api/health", { cache: "no-store" });
            if (!response.ok) {
                throw new Error("HTTP " + response.status);
            }
            const data = await response.json();
            if (pill) {
                pill.classList.remove("offline");
                pill.classList.add("online");
                const textEl = pill.querySelector(".status-text");
                if (textEl) {
                    textEl.textContent = "Backend: " + (data.status || "UP");
                }
            }
            return { ok: true, data };
        } catch (err) {
            if (pill) {
                pill.classList.remove("online");
                pill.classList.add("offline");
                const textEl = pill.querySelector(".status-text");
                if (textEl) {
                    textEl.textContent = "Backend: Offline";
                }
            }
            return { ok: false, error: err.message };
        }
    }
};

const STORAGE_KEY = "fitsync_demo_state_v1";
const SESSION_KEY = "fitsync_demo_session_v1";

function createDefaultDemoState() {
    return {
        isDemoData: true,
        members: [
            {
                id: "M-101",
                name: "Aarav Sharma",
                email: "aarav.sharma@example.com",
                phone: "+91 98765 43210",
                plan: "Quarterly",
                trainerId: "T-01",
                status: "Active",
                joinedDate: "2026-10-02",
                expiryDate: "2027-01-02",
                goal: "Lean Muscle & Strength",
                streakDays: 12,
                completedExercises: ["ex-1", "ex-2"]
            },
            {
                id: "M-102",
                name: "Priya Nair",
                email: "priya.nair@example.com",
                phone: "+91 98201 55412",
                plan: "Yearly",
                trainerId: "T-02",
                status: "Active",
                joinedDate: "2026-06-15",
                expiryDate: "2027-06-15",
                goal: "HIIT Endurance & Fat Loss",
                streakDays: 19,
                completedExercises: ["ex-1"]
            },
            {
                id: "M-103",
                name: "Rohan Verma",
                email: "rohan.verma@example.com",
                phone: "+91 97654 22109",
                plan: "Monthly",
                trainerId: "T-01",
                status: "Expiring",
                joinedDate: "2026-11-18",
                expiryDate: "2026-12-18",
                goal: "Athletic Conditioning",
                streakDays: 5,
                completedExercises: []
            },
            {
                id: "M-104",
                name: "Sneha Kulkarni",
                email: "sneha.k@example.com",
                phone: "+91 99112 88340",
                plan: "Quarterly",
                trainerId: "T-03",
                status: "Active",
                joinedDate: "2026-11-28",
                expiryDate: "2027-02-28",
                goal: "Mobility & Core Stability",
                streakDays: 8,
                completedExercises: []
            },
            {
                id: "M-105",
                name: "Vikram Patel",
                email: "vikram.patel@example.com",
                phone: "+91 98980 11223",
                plan: "Monthly",
                trainerId: "T-04",
                status: "Expired",
                joinedDate: "2026-10-10",
                expiryDate: "2026-11-10",
                goal: "Strength Foundations",
                streakDays: 0,
                completedExercises: []
            },
            {
                id: "M-106",
                name: "Ananya Iyer",
                email: "ananya.iyer@example.com",
                phone: "+91 98450 77889",
                plan: "Yearly",
                trainerId: "T-02",
                status: "Active",
                joinedDate: "2026-12-05",
                expiryDate: "2027-12-05",
                goal: "Strength & Conditioning",
                streakDays: 7,
                completedExercises: []
            },
            {
                id: "M-107",
                name: "Kabir Mehta",
                email: "kabir.mehta@example.com",
                phone: "+91 98111 44556",
                plan: "Quarterly",
                trainerId: "T-03",
                status: "Expiring",
                joinedDate: "2026-09-21",
                expiryDate: "2026-12-21",
                goal: "Posture & Core Recovery",
                streakDays: 4,
                completedExercises: []
            },
            {
                id: "M-108",
                name: "Meera Krishnan",
                email: "meera.k@example.com",
                phone: "+91 99001 66778",
                plan: "Monthly",
                trainerId: "T-04",
                status: "Active",
                joinedDate: "2026-12-09",
                expiryDate: "2027-01-09",
                goal: "Functional Hypertrophy",
                streakDays: 4,
                completedExercises: []
            }
        ],
        trainers: [
            {
                id: "T-01",
                name: "Coach Arjun Rao",
                specialization: "Strength & Powerlifting",
                availability: "Available",
                schedule: "Mon–Sat • 6:00 AM – 2:00 PM",
                experience: "7 yrs"
            },
            {
                id: "T-02",
                name: "Coach Zara Siddiqui",
                specialization: "HIIT & Metabolic Conditioning",
                availability: "In Session",
                schedule: "Mon–Sat • 7:00 AM – 3:00 PM",
                experience: "5 yrs"
            },
            {
                id: "T-03",
                name: "Coach Devansh Joshi",
                specialization: "Mobility, Rehab & Core",
                availability: "Available",
                schedule: "Tue–Sun • 9:00 AM – 5:00 PM",
                experience: "6 yrs"
            },
            {
                id: "T-04",
                name: "Coach Elena D'Souza",
                specialization: "Hypertrophy & Sports Nutrition",
                availability: "Off Duty",
                schedule: "Mon–Fri • 4:00 PM – 9:30 PM",
                experience: "8 yrs"
            }
        ],
        membershipPlans: [
            {
                id: "P-MONTHLY",
                name: "Monthly",
                price: 49,
                duration: "1 Month (30 Days)",
                tagline: "Flexible month-to-month access",
                featured: false,
                features: [
                    "Full gym floor & cardio zone access",
                    "Basic attendance & progress tracking",
                    "1 onboarding fitness assessment"
                ]
            },
            {
                id: "P-QUARTERLY",
                name: "Quarterly",
                price: 129,
                duration: "3 Months (90 Days)",
                tagline: "Most popular for steady transformation",
                featured: true,
                features: [
                    "Everything in Monthly plan",
                    "Dedicated personal trainer check-ins",
                    "Custom workout split + AI coach tips",
                    "Save 12% compared to monthly"
                ]
            },
            {
                id: "P-YEARLY",
                name: "Yearly",
                price: 449,
                duration: "12 Months (365 Days)",
                tagline: "Best value for year-round athletes",
                featured: false,
                features: [
                    "Unlimited studio classes & recovery zone",
                    "Priority 1-on-1 trainer programming",
                    "Quarterly body composition reviews",
                    "Save 24% compared to monthly"
                ]
            }
        ],
        workouts: [
            { id: "ex-1", category: "Strength", name: "Barbell Back Squat", sets: 4, reps: "6–8", rest: "120s", focus: "Quads & Glutes" },
            { id: "ex-2", category: "Strength", name: "Incline Dumbbell Bench Press", sets: 4, reps: "8–10", rest: "90s", focus: "Upper Chest" },
            { id: "ex-3", category: "Hypertrophy", name: "Lat Pulldown (Wide Grip)", sets: 3, reps: "10–12", rest: "75s", focus: "Lats & Upper Back" },
            { id: "ex-4", category: "Hypertrophy", name: "Romanian Deadlift", sets: 3, reps: "10", rest: "90s", focus: "Hamstrings & Posterior" },
            { id: "ex-5", category: "Cardio & HIIT", name: "Assault Bike Sprint Intervals", sets: 8, reps: "20s on / 40s off", rest: "40s", focus: "VO2 Max & Fat Burn" },
            { id: "ex-6", category: "Cardio & HIIT", name: "Battle Rope Power Slams", sets: 4, reps: "30 sec", rest: "45s", focus: "Conditioning & Shoulders" },
            { id: "ex-7", category: "Mobility & Core", name: "Hanging Leg Raises", sets: 3, reps: "12–15", rest: "60s", focus: "Lower Abs" },
            { id: "ex-8", category: "Mobility & Core", name: "World's Greatest Stretch + Thoracic Rotation", sets: 3, reps: "8 / side", rest: "30s", focus: "Hip & Spine Mobility" }
        ],
        weeklyAttendance: [
            { label: "Mon", value: 42 },
            { label: "Tue", value: 48 },
            { label: "Wed", value: 39 },
            { label: "Thu", value: 54 },
            { label: "Fri", value: 51 },
            { label: "Sat", value: 62 },
            { label: "Sun", value: 34 }
        ],
        attendanceRecords: [
            { id: "A-501", memberId: "M-101", memberName: "Aarav Sharma", date: "2026-12-13", time: "07:15 AM", session: "Strength Floor", status: "Checked In" },
            { id: "A-502", memberId: "M-102", memberName: "Priya Nair", date: "2026-12-13", time: "07:45 AM", session: "HIIT Studio", status: "Checked In" },
            { id: "A-503", memberId: "M-104", memberName: "Sneha Kulkarni", date: "2026-12-13", time: "09:10 AM", session: "Mobility Lab", status: "Checked In" },
            { id: "A-504", memberId: "M-106", memberName: "Ananya Iyer", date: "2026-12-13", time: "10:05 AM", session: "Strength Floor", status: "Checked In" },
            { id: "A-505", memberId: "M-101", memberName: "Aarav Sharma", date: "2026-12-12", time: "07:20 AM", session: "Strength Floor", status: "Completed" },
            { id: "A-506", memberId: "M-103", memberName: "Rohan Verma", date: "2026-12-12", time: "06:30 PM", session: "Conditioning", status: "Completed" },
            { id: "A-507", memberId: "M-102", memberName: "Priya Nair", date: "2026-12-11", time: "07:50 AM", session: "HIIT Studio", status: "Completed" },
            { id: "A-508", memberId: "M-101", memberName: "Aarav Sharma", date: "2026-12-10", time: "07:10 AM", session: "Strength Floor", status: "Completed" }
        ],
        memberProgress: [
            { label: "Wk 1", value: 76.4 },
            { label: "Wk 2", value: 75.8 },
            { label: "Wk 3", value: 75.1 },
            { label: "Wk 4", value: 74.6 },
            { label: "Wk 5", value: 73.9 },
            { label: "Wk 6", value: 73.2 }
        ],
        memberWorkoutsCompletedTrend: [
            { label: "Wk 1", value: 3 },
            { label: "Wk 2", value: 4 },
            { label: "Wk 3", value: 4 },
            { label: "Wk 4", value: 5 },
            { label: "Wk 5", value: 5 },
            { label: "Wk 6", value: 6 }
        ]
    };
}

const FitSyncStore = {
    getState() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (_) {
            // Fall back to fresh state if sessionStorage is unavailable
        }
        const initial = createDefaultDemoState();
        this.saveState(initial);
        return initial;
    },

    saveState(state) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) {
            // Ignore storage quota errors
        }
    },

    resetState() {
        const fresh = createDefaultDemoState();
        this.saveState(fresh);
        return fresh;
    },

    setSession(sessionObj) {
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
        } catch (_) {}
    },

    getSession() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    },

    clearSession() {
        try {
            sessionStorage.removeItem(SESSION_KEY);
        } catch (_) {}
    }
};

const FitSyncUI = {
    escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    },

    initials(name) {
        const parts = String(name || "FS").trim().split(/\s+/);
        return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "FS";
    },

    formatCurrency(amount) {
        return "$" + Number(amount || 0).toLocaleString("en-US");
    },

    statusBadge(status) {
        const s = String(status || "").toLowerCase();
        if (s === "active" || s === "available" || s === "checked in" || s === "completed") {
            return `<span class="badge badge-active">${this.escapeHtml(status)}</span>`;
        }
        if (s === "expiring" || s === "in session") {
            return `<span class="badge badge-expiring">${this.escapeHtml(status)}</span>`;
        }
        return `<span class="badge badge-expired">${this.escapeHtml(status)}</span>`;
    },

    showToast(message) {
        let container = document.getElementById("toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "toast-container";
            container.className = "toast-container";
            document.body.appendChild(container);
        }
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, 3200);
    },

    setupMobileSidebar() {
        const toggle = document.getElementById("menu-toggle");
        const sidebar = document.getElementById("sidebar");
        const overlay = document.getElementById("sidebar-overlay");
        if (!toggle || !sidebar || !overlay) return;

        const close = () => {
            sidebar.classList.remove("open");
            overlay.classList.remove("open");
        };

        toggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
            overlay.classList.toggle("open");
        });
        overlay.addEventListener("click", close);

        sidebar.querySelectorAll(".nav-item").forEach((item) => {
            item.addEventListener("click", () => {
                if (window.innerWidth <= 900) close();
            });
        });
    },

    renderBarChart(containerId, items, unitSuffix = "") {
        const container = document.getElementById(containerId);
        if (!container || !items.length) return;

        const width = 560;
        const height = 230;
        const padLeft = 36;
        const padRight = 18;
        const padTop = 18;
        const padBottom = 34;
        const plotW = width - padLeft - padRight;
        const plotH = height - padTop - padBottom;
        const maxVal = Math.max(...items.map((d) => d.value), 10);
        const step = plotW / items.length;
        const barW = Math.min(38, step * 0.54);

        const gridLines = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const val = Math.round(maxVal * ratio);
            return `
                <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 3" />
                <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${val}</text>
            `;
        }).join("");

        const bars = items.map((d, idx) => {
            const barH = Math.max(4, (d.value / maxVal) * plotH);
            const x = padLeft + idx * step + (step - barW) / 2;
            const y = padTop + plotH - barH;
            return `
                <g class="svg-bar-group" data-label="${this.escapeHtml(d.label)}" data-value="${d.value}${this.escapeHtml(unitSuffix)}">
                    <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="7" fill="url(#fitBarGrad)" style="cursor:pointer;transition:opacity 0.15s" />
                    <text x="${x + barW / 2}" y="${height - 12}" text-anchor="middle" fill="#94a3b8" font-size="11.5">${this.escapeHtml(d.label)}</text>
                </g>
            `;
        }).join("");

        container.innerHTML = `
            <div class="chart-tooltip" id="${containerId}-tooltip"></div>
            <svg viewBox="0 0 ${width} ${height}" width="100%" height="230" role="img" aria-label="Bar chart">
                <defs>
                    <linearGradient id="fitBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#38bdf8" />
                        <stop offset="100%" stop-color="#7c3aed" />
                    </linearGradient>
                </defs>
                ${gridLines}
                ${bars}
            </svg>
        `;

        const tooltip = document.getElementById(`${containerId}-tooltip`);
        container.querySelectorAll(".svg-bar-group").forEach((grp) => {
            grp.addEventListener("mouseenter", (e) => {
                if (!tooltip) return;
                tooltip.textContent = `${grp.dataset.label}: ${grp.dataset.value}`;
                tooltip.style.opacity = "1";
                const rect = container.getBoundingClientRect();
                tooltip.style.left = Math.min(rect.width - 110, Math.max(8, e.clientX - rect.left - 30)) + "px";
                tooltip.style.top = Math.max(4, e.clientY - rect.top - 36) + "px";
            });
            grp.addEventListener("mouseleave", () => {
                if (tooltip) tooltip.style.opacity = "0";
            });
        });
    },

    renderLineChart(containerId, items, unitSuffix = "") {
        const container = document.getElementById(containerId);
        if (!container || !items.length) return;

        const width = 560;
        const height = 230;
        const padLeft = 44;
        const padRight = 22;
        const padTop = 20;
        const padBottom = 34;
        const plotW = width - padLeft - padRight;
        const plotH = height - padTop - padBottom;

        const values = items.map((d) => d.value);
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        const span = Math.max(1, maxVal - minVal);
        const yMin = minVal - span * 0.2;
        const yMax = maxVal + span * 0.2;

        const coords = items.map((d, i) => {
            const x = padLeft + (items.length === 1 ? plotW / 2 : (i / (items.length - 1)) * plotW);
            const y = padTop + plotH - ((d.value - yMin) / (yMax - yMin)) * plotH;
            return { x, y, ...d };
        });

        const pathD = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
        const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${padTop + plotH} L ${coords[0].x.toFixed(1)} ${padTop + plotH} Z`;

        const gridLines = [0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const val = (yMin + (yMax - yMin) * ratio).toFixed(1);
            return `
                <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 3" />
                <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${val}</text>
            `;
        }).join("");

        const dots = coords.map((p) => `
            <g class="svg-dot-group" data-label="${this.escapeHtml(p.label)}" data-value="${p.value}${this.escapeHtml(unitSuffix)}">
                <circle cx="${p.x}" cy="${p.y}" r="5" fill="#38bdf8" stroke="#0b1120" stroke-width="2" style="cursor:pointer" />
                <text x="${p.x}" y="${height - 12}" text-anchor="middle" fill="#94a3b8" font-size="11.5">${this.escapeHtml(p.label)}</text>
            </g>
        `).join("");

        container.innerHTML = `
            <div class="chart-tooltip" id="${containerId}-tooltip"></div>
            <svg viewBox="0 0 ${width} ${height}" width="100%" height="230" role="img" aria-label="Progress line chart">
                <defs>
                    <linearGradient id="fitAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="rgba(56, 189, 248, 0.35)" />
                        <stop offset="100%" stop-color="rgba(124, 58, 237, 0.02)" />
                    </linearGradient>
                    <linearGradient id="fitStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stop-color="#8b5cf6" />
                        <stop offset="100%" stop-color="#38bdf8" />
                    </linearGradient>
                </defs>
                ${gridLines}
                <path d="${areaD}" fill="url(#fitAreaGrad)" />
                <path d="${pathD}" fill="none" stroke="url(#fitStrokeGrad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                ${dots}
            </svg>
        `;

        const tooltip = document.getElementById(`${containerId}-tooltip`);
        container.querySelectorAll(".svg-dot-group").forEach((grp) => {
            grp.addEventListener("mouseenter", (e) => {
                if (!tooltip) return;
                tooltip.textContent = `${grp.dataset.label}: ${grp.dataset.value}`;
                tooltip.style.opacity = "1";
                const rect = container.getBoundingClientRect();
                tooltip.style.left = Math.min(rect.width - 110, Math.max(8, e.clientX - rect.left - 30)) + "px";
                tooltip.style.top = Math.max(4, e.clientY - rect.top - 36) + "px";
            });
            grp.addEventListener("mouseleave", () => {
                if (tooltip) tooltip.style.opacity = "0";
            });
        });
    },

    generateAiDemoReply(promptText, contextRole = "admin") {
        const q = String(promptText || "").toLowerCase();

        if (q.includes("churn") || q.includes("expir") || q.includes("renew")) {
            return [
                "AI Demo Insight — Retention Playbook:",
                "1. Reach out 7 days before expiry with a 1-click Quarterly upgrade incentive.",
                "2. Flag members with fewer than 2 check-ins in the past 10 days for a trainer check-in.",
                "3. Pair expiring Monthly members with a complimentary 20-minute form review."
            ].join("\n");
        }
        if (q.includes("fat") || q.includes("weight") || q.includes("lean") || q.includes("hiit")) {
            return [
                "AI Demo Plan — 4-Day Fat Loss & Conditioning Split:",
                "• Day 1: Upper Strength + 12 min Assault Bike intervals",
                "• Day 2: Lower Body + Core (Squats 4x8, RDL 3x10, Hanging Leg Raises 3x12)",
                "• Day 3: Active Recovery (8k–10k steps + 15 min mobility)",
                "• Day 4: Full-Body Metabolic Circuit (Battle Ropes + Kettlebell Swings)",
                "Target 1.6–2.0g protein/kg bodyweight and 7.5+ hours sleep."
            ].join("\n");
        }
        if (q.includes("diet") || q.includes("protein") || q.includes("meal") || q.includes("nutrition")) {
            return [
                "AI Demo Nutrition Guide:",
                "• Breakfast: Oats + whey/Greek yogurt + berries (35g protein)",
                "• Lunch: Grilled chicken/paneer bowl, brown rice, greens (40g protein)",
                "• Pre-Workout: Banana + black coffee 30 min prior",
                "• Dinner: Lean fish/tofu stir-fry with roasted veggies (38g protein)"
            ].join("\n");
        }
        if (q.includes("muscle") || q.includes("strength") || q.includes("split") || q.includes("workout")) {
            return [
                "AI Demo Programming — Progressive Overload Focus:",
                "• Compound Lifts: Add 2.5 kg once you hit the top of your rep range cleanly.",
                "• Volume: 10–14 working sets per muscle group weekly.",
                "• Today's Pick: Barbell Back Squat (4x6–8), Incline DB Press (4x8–10), Lat Pulldown (3x10–12)."
            ].join("\n");
        }

        if (contextRole === "member") {
            return [
                `AI Coach (Demo) analyzed your question: "${promptText}"`,
                "• Keep 1–2 reps in reserve on primary compound lifts today.",
                "• Complete your mobility warm-up before hitting working sets.",
                "• Note: Live GenAI personalization will connect in the next backend phase."
            ].join("\n");
        }

        return [
            `AI Assistant (Demo Response) for: "${promptText}"`,
            "• Peak gym check-ins occur between 6:30–9:00 AM and 6:00–8:30 PM.",
            "• Consider scheduling extra HIIT sessions on Thursdays and Saturdays where attendance peaks.",
            "• Note: This is a simulated demo response prior to GenAI backend integration."
        ].join("\n");
    }
};

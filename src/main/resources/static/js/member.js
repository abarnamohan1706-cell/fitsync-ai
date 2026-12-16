/**
 * FitSync AI - Member Dashboard Controller (Demo Data Mode)
 */
(function () {
    const state = FitSyncStore.getState();
    const session = FitSyncStore.getSession();
    let activeMetric = "weight";

    const member =
        (session && session.memberId && state.members.find((m) => m.id === session.memberId)) ||
        state.members[0];

    const trainer = state.trainers.find((t) => t.id === member.trainerId) || state.trainers[0];

    const SECTION_META = {
        overview: { title: "Member Dashboard", subtitle: "Membership, workouts, attendance & AI recommendations" },
        workout: { title: "Personal Workout Plan", subtitle: "Exercises, sets, reps & today's checklist" },
        attendance: { title: "Attendance History", subtitle: "Your check-in records and training consistency" },
        "ai-coach": { title: "AI Workout Coach", subtitle: "Smart training recommendations (Demo Mode)" }
    };

    function switchSection(key) {
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === key);
        });
        document.querySelectorAll(".view-section").forEach((sec) => {
            sec.classList.toggle("active", sec.id === "member-section-" + key);
        });
        const meta = SECTION_META[key] || SECTION_META.overview;
        document.getElementById("member-topbar-title").textContent = meta.title;
        document.getElementById("member-topbar-subtitle").textContent = meta.subtitle;

        if (key === "overview") {
            renderProgressChart();
        }
    }

    function computeDaysRemaining(expiryStr) {
        const refToday = new Date("2026-12-13T00:00:00");
        const exp = new Date(expiryStr + "T00:00:00");
        const diffDays = Math.ceil((exp - refToday) / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    function renderHeaderAndWelcome() {
        document.getElementById("member-avatar").textContent = FitSyncUI.initials(member.name);
        document.getElementById("member-chip-name").textContent = member.name;

        const daysLeft = computeDaysRemaining(member.expiryDate);
        const myAttendance = state.attendanceRecords.filter((a) => a.memberId === member.id);

        document.getElementById("member-welcome-banner").innerHTML = `
            <div>
                <div class="badge badge-purple" style="margin-bottom:10px;">Goal: ${FitSyncUI.escapeHtml(member.goal || "Fitness & Strength")}</div>
                <h2>Welcome back, ${FitSyncUI.escapeHtml(member.name)}!</h2>
                <p style="color:var(--text-secondary);font-size:0.92rem;">
                    You are on a <strong>${member.streakDays || 0}-day</strong> training streak with <strong>${myAttendance.length}</strong> recorded check-ins.
                </p>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
                <div style="padding:12px 16px;border-radius:12px;background:rgba(11,17,32,0.75);border:1px solid var(--border-subtle);">
                    <div style="font-size:0.75rem;color:var(--text-muted);">Plan Status</div>
                    <div style="margin-top:4px;">${FitSyncUI.statusBadge(member.status)}</div>
                </div>
                <div style="padding:12px 16px;border-radius:12px;background:rgba(11,17,32,0.75);border:1px solid var(--border-subtle);">
                    <div style="font-size:0.75rem;color:var(--text-muted);">Days Remaining</div>
                    <div style="font-size:1.1rem;font-weight:700;margin-top:2px;">${daysLeft > 0 ? daysLeft + " days" : "Expired"}</div>
                </div>
            </div>
        `;
    }

    function renderMembershipAndTrainer() {
        const planObj = state.membershipPlans.find((p) => p.name === member.plan) || state.membershipPlans[0];
        const daysLeft = computeDaysRemaining(member.expiryDate);
        const pctRemaining = Math.max(0, Math.min(100, Math.round((daysLeft / 90) * 100)));

        document.getElementById("membership-details-card").innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">Membership Details</div>
                    <div class="card-subtitle">Plan summary &amp; expiry tracking</div>
                </div>
                ${FitSyncUI.statusBadge(member.status)}
            </div>
            <div style="display:grid;gap:12px;">
                <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                    <span style="color:var(--text-secondary);">Active Plan</span>
                    <strong>${FitSyncUI.escapeHtml(member.plan)} (${FitSyncUI.formatCurrency(planObj.price)})</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                    <span style="color:var(--text-secondary);">Start Date</span>
                    <span>${FitSyncUI.escapeHtml(member.joinedDate)}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                    <span style="color:var(--text-secondary);">Expiry Date</span>
                    <strong style="color:var(--blue);">${FitSyncUI.escapeHtml(member.expiryDate)}</strong>
                </div>
                <div class="stat-bar-row" style="margin-top:6px;">
                    <div class="stat-bar-label">
                        <span>Cycle Remaining</span>
                        <strong>${daysLeft > 0 ? daysLeft + " days left" : "Renewal needed"}</strong>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill ${daysLeft <= 10 ? "amber" : "green"}" style="width:${pctRemaining}%"></div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("assigned-trainer-card").innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">Assigned Trainer</div>
                    <div class="card-subtitle">Your dedicated FitSync coach</div>
                </div>
                ${FitSyncUI.statusBadge(trainer.availability)}
            </div>
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
                <div class="avatar avatar-lg">${FitSyncUI.initials(trainer.name)}</div>
                <div>
                    <div style="font-size:1.05rem;font-weight:700;">${FitSyncUI.escapeHtml(trainer.name)}</div>
                    <div style="font-size:0.86rem;color:var(--text-secondary);">${FitSyncUI.escapeHtml(trainer.specialization)}</div>
                </div>
            </div>
            <div style="display:grid;gap:8px;font-size:0.86rem;color:var(--text-secondary);">
                <div><strong>Schedule:</strong> ${FitSyncUI.escapeHtml(trainer.schedule)}</div>
                <div><strong>Experience:</strong> ${FitSyncUI.escapeHtml(trainer.experience)}</div>
                <div><strong>Next Check-In:</strong> Tomorrow • 07:30 AM (Form &amp; Progress Review)</div>
            </div>
        `;
    }

    function renderProgressChart() {
        if (activeMetric === "weight") {
            FitSyncUI.renderLineChart("member-progress-chart", state.memberProgress, " kg");
        } else {
            FitSyncUI.renderBarChart("member-progress-chart", state.memberWorkoutsCompletedTrend, " sessions");
        }
    }

    function renderAiRecommendationCard() {
        document.getElementById("ai-recommendation-card").innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">AI Workout Recommendations</div>
                    <div class="card-subtitle">Personalized demo insights for ${FitSyncUI.escapeHtml(member.goal)}</div>
                </div>
                <span class="badge badge-purple">Demo AI</span>
            </div>
            <div style="display:grid;gap:12px;">
                <div style="padding:12px 14px;border-radius:12px;background:var(--bg-secondary);border:1px solid rgba(139,92,246,0.28);">
                    <div style="font-weight:600;font-size:0.9rem;margin-bottom:4px;">Today's Focus: Progressive Overload</div>
                    <p style="font-size:0.83rem;color:var(--text-secondary);">
                        Your consistency improved over the past 3 weeks. Add 2.5 kg to Barbell Back Squats if your last 4x8 set felt controlled.
                    </p>
                </div>
                <div style="padding:12px 14px;border-radius:12px;background:var(--bg-secondary);border:1px solid rgba(56,189,248,0.25);">
                    <div style="font-weight:600;font-size:0.9rem;margin-bottom:4px;">Recovery &amp; Hydration Tip</div>
                    <p style="font-size:0.83rem;color:var(--text-secondary);">
                        Pair your strength session with 10 minutes of thoracic mobility and aim for 30g+ protein within 60 minutes post-workout.
                    </p>
                </div>
                <button type="button" class="btn btn-primary btn-sm" id="open-ai-coach-btn">Chat with AI Workout Coach</button>
            </div>
        `;
        document.getElementById("open-ai-coach-btn").addEventListener("click", () => switchSection("ai-coach"));
    }

    function renderWorkoutLists() {
        const doneSet = new Set(member.completedExercises || []);
        const personalPlan = state.workouts.slice(0, 6);

        const renderItems = (items) => items.map((w) => {
            const isDone = doneSet.has(w.id);
            return `
                <div class="exercise-check ${isDone ? "done" : ""}">
                    <label>
                        <input type="checkbox" data-toggle-ex="${FitSyncUI.escapeHtml(w.id)}" ${isDone ? "checked" : ""}>
                        <div>
                            <div style="font-weight:600;font-size:0.9rem;">${FitSyncUI.escapeHtml(w.name)}</div>
                            <div style="font-size:0.78rem;color:var(--text-secondary);">
                                ${FitSyncUI.escapeHtml(w.category)} • ${FitSyncUI.escapeHtml(w.focus)}
                            </div>
                        </div>
                    </label>
                    <span class="badge badge-info">${FitSyncUI.escapeHtml(w.sets)} × ${FitSyncUI.escapeHtml(w.reps)}</span>
                </div>
            `;
        }).join("");

        document.getElementById("overview-workout-list").innerHTML = renderItems(personalPlan.slice(0, 4));
        document.getElementById("full-workout-list").innerHTML = renderItems(personalPlan);

        const completedCount = personalPlan.filter((w) => doneSet.has(w.id)).length;
        document.getElementById("workout-completion-badge").textContent = `${completedCount} / ${personalPlan.length} Completed`;
        document.getElementById("workout-goal-subtitle").textContent = `Goal: ${member.goal} • Trainer: ${trainer.name} (demo)`;
    }

    function renderAttendanceTables() {
        const records = state.attendanceRecords.filter((a) => a.memberId === member.id);
        const rows = records.length
            ? records
            : [{ id: "—", date: "No records yet", time: "—", session: "Open Gym", status: "Completed" }];

        document.getElementById("overview-attendance-body").innerHTML = rows.slice(0, 4).map((a) => `
            <tr>
                <td><strong>${FitSyncUI.escapeHtml(a.date)}</strong></td>
                <td>${FitSyncUI.escapeHtml(a.time)}</td>
                <td><span class="badge badge-info">${FitSyncUI.escapeHtml(a.session)}</span></td>
                <td>${FitSyncUI.statusBadge(a.status)}</td>
            </tr>
        `).join("");

        document.getElementById("full-attendance-body").innerHTML = rows.map((a) => `
            <tr>
                <td><span style="font-family:monospace;color:var(--text-muted);">${FitSyncUI.escapeHtml(a.id)}</span></td>
                <td><strong>${FitSyncUI.escapeHtml(a.date)}</strong></td>
                <td>${FitSyncUI.escapeHtml(a.time)}</td>
                <td><span class="badge badge-info">${FitSyncUI.escapeHtml(a.session)}</span></td>
                <td>${FitSyncUI.statusBadge(a.status)}</td>
            </tr>
        `).join("");
    }

    function bindEvents() {
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.addEventListener("click", () => switchSection(btn.dataset.section));
        });

        document.getElementById("view-full-workout-btn").addEventListener("click", () => switchSection("workout"));
        document.getElementById("view-full-attendance-btn").addEventListener("click", () => switchSection("attendance"));

        document.getElementById("progress-metric-tabs").addEventListener("click", (e) => {
            const tab = e.target.closest("[data-metric]");
            if (!tab) return;
            activeMetric = tab.dataset.metric;
            document.querySelectorAll("#progress-metric-tabs .pill-tab").forEach((b) => {
                b.classList.toggle("active", b.dataset.metric === activeMetric);
            });
            renderProgressChart();
        });

        document.addEventListener("change", (e) => {
            const checkbox = e.target.closest("[data-toggle-ex]");
            if (!checkbox) return;
            const exId = checkbox.dataset.toggleEx;
            const list = new Set(member.completedExercises || []);
            if (checkbox.checked) {
                list.add(exId);
            } else {
                list.delete(exId);
            }
            member.completedExercises = Array.from(list);
            FitSyncStore.saveState(state);
            renderWorkoutLists();
        });

        document.getElementById("member-self-checkin-btn").addEventListener("click", () => {
            const now = new Date();
            state.attendanceRecords.unshift({
                id: "A-" + (501 + state.attendanceRecords.length),
                memberId: member.id,
                memberName: member.name,
                date: "2026-12-13",
                time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
                session: "Personal Training",
                status: "Checked In"
            });
            member.streakDays = (member.streakDays || 0) + 1;
            FitSyncStore.saveState(state);
            renderHeaderAndWelcome();
            renderAttendanceTables();
            FitSyncUI.showToast("Demo check-in logged!");
        });

        // Member AI Chat
        const chatBox = document.getElementById("member-chat-messages");
        const chatInput = document.getElementById("member-chat-input");

        function sendMemberPrompt(text) {
            const clean = text.trim();
            if (!clean) return;

            const userBubble = document.createElement("div");
            userBubble.className = "chat-msg user";
            userBubble.textContent = clean;
            chatBox.appendChild(userBubble);
            chatBox.scrollTop = chatBox.scrollHeight;

            setTimeout(() => {
                const reply = document.createElement("div");
                reply.className = "chat-msg assistant";
                reply.textContent = FitSyncUI.generateAiDemoReply(clean, "member");
                chatBox.appendChild(reply);
                chatBox.scrollTop = chatBox.scrollHeight;
            }, 300);
        }

        document.getElementById("member-chat-form").addEventListener("submit", (e) => {
            e.preventDefault();
            sendMemberPrompt(chatInput.value);
            chatInput.value = "";
        });

        document.getElementById("member-ai-prompts").addEventListener("click", (e) => {
            const chip = e.target.closest("[data-prompt]");
            if (chip) sendMemberPrompt(chip.dataset.prompt);
        });
    }

    FitSyncUI.setupMobileSidebar();
    FitSyncAPI.checkHealth();
    renderHeaderAndWelcome();
    renderMembershipAndTrainer();
    renderProgressChart();
    renderAiRecommendationCard();
    renderWorkoutLists();
    renderAttendanceTables();
    bindEvents();
})();

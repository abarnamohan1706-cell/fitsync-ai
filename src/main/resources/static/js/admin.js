/**
 * FitSync AI - Admin Dashboard Controller (Demo Data Mode)
 */
(function () {
    let state = FitSyncStore.getState();
    let activeSection = "overview";
    let activeWorkoutCategory = "All";

    const SECTION_META = {
        overview: { title: "Overview", subtitle: "Center performance, attendance & membership metrics" },
        members: { title: "Members", subtitle: "Search, add, edit, and manage member profiles" },
        trainers: { title: "Trainers", subtitle: "Coaching roster, specializations & assigned members" },
        plans: { title: "Membership Plans", subtitle: "Monthly, Quarterly & Yearly subscription tiers" },
        workouts: { title: "Workout Plans", subtitle: "Training categories, exercises, sets & repetitions" },
        attendance: { title: "Attendance", subtitle: "Daily check-in desk and attendance history" },
        subscriptions: { title: "Subscriptions", subtitle: "Active plans, expiring accounts & renewal reminders" },
        "ai-assistant": { title: "AI Fitness Assistant", subtitle: "Interactive fitness & gym management demo assistant" }
    };

    function getTrainerName(trainerId) {
        const trainer = state.trainers.find((t) => t.id === trainerId);
        return trainer ? trainer.name : "Unassigned";
    }

    function getPlanPrice(planName) {
        const found = state.membershipPlans.find((p) => p.name === planName);
        return found ? found.price : 49;
    }

    function computeMonthlyRevenue() {
        return state.members
            .filter((m) => m.status !== "Expired")
            .reduce((sum, m) => {
                const price = getPlanPrice(m.plan);
                if (m.plan === "Quarterly") return sum + Math.round(price / 3);
                if (m.plan === "Yearly") return sum + Math.round(price / 12);
                return sum + price;
            }, 0) + 4200; // Base demo recurring cohort for realistic gym KPI
    }

    function getTodayDateString() {
        return "2026-12-13";
    }

    function switchSection(sectionKey) {
        activeSection = sectionKey;
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === sectionKey);
        });
        document.querySelectorAll(".view-section").forEach((sec) => {
            sec.classList.toggle("active", sec.id === "section-" + sectionKey);
        });
        const meta = SECTION_META[sectionKey] || SECTION_META.overview;
        document.getElementById("topbar-title").textContent = meta.title;
        document.getElementById("topbar-subtitle").textContent = meta.subtitle;

        if (sectionKey === "overview") {
            FitSyncUI.renderBarChart("weekly-attendance-chart", state.weeklyAttendance, " check-ins");
        }
    }

    function renderOverview() {
        const totalMembers = state.members.length;
        const activeMembers = state.members.filter((m) => m.status === "Active").length;
        const expiringMembers = state.members.filter((m) => m.status === "Expiring").length;
        const expiredMembers = state.members.filter((m) => m.status === "Expired").length;
        const todayCount = state.attendanceRecords.filter((a) => a.date === getTodayDateString()).length;
        const revenue = computeMonthlyRevenue();

        const kpis = [
            { label: "Total Members", value: totalMembers, meta: "Demo roster total", up: "+3 this month" },
            { label: "Active Members", value: activeMembers, meta: `${Math.round((activeMembers / Math.max(1, totalMembers)) * 100)}% retention`, up: "Healthy" },
            { label: "Total Trainers", value: state.trainers.length, meta: `${state.trainers.filter((t) => t.availability === "Available").length} available now`, up: "Full staff" },
            { label: "Today's Attendance", value: todayCount, meta: "Recorded check-ins", up: "Live demo" },
            { label: "Monthly Revenue", value: FitSyncUI.formatCurrency(revenue), meta: "Estimated recurring", up: "+8.4%" }
        ];

        document.getElementById("overview-kpis").innerHTML = kpis.map((k) => `
            <div class="card kpi-card">
                <div class="kpi-head">
                    <span class="kpi-label">${FitSyncUI.escapeHtml(k.label)}</span>
                    <div class="kpi-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    </div>
                </div>
                <div class="kpi-value">${FitSyncUI.escapeHtml(k.value)}</div>
                <div class="kpi-meta"><span class="up">${FitSyncUI.escapeHtml(k.up)}</span> • ${FitSyncUI.escapeHtml(k.meta)}</div>
            </div>
        `).join("");

        FitSyncUI.renderBarChart("weekly-attendance-chart", state.weeklyAttendance, " check-ins");

        const planCounts = ["Monthly", "Quarterly", "Yearly"].map((planName) => ({
            label: `${planName} Plan`,
            count: state.members.filter((m) => m.plan === planName).length
        }));

        const statusRows = [
            { label: "Active Memberships", count: activeMembers, cls: "green" },
            { label: "Expiring Soon", count: expiringMembers, cls: "amber" },
            { label: "Expired", count: expiredMembers, cls: "red" },
            ...planCounts.map((p) => ({ label: p.label, count: p.count, cls: "" }))
        ];

        document.getElementById("membership-stats-bars").innerHTML = statusRows.map((row) => {
            const pct = Math.round((row.count / Math.max(1, totalMembers)) * 100);
            return `
                <div class="stat-bar-row">
                    <div class="stat-bar-label">
                        <span>${FitSyncUI.escapeHtml(row.label)}</span>
                        <strong>${row.count} (${pct}%)</strong>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill ${row.cls}" style="width:${pct}%"></div>
                    </div>
                </div>
            `;
        }).join("");

        const recent = [...state.members].slice(-5).reverse();
        document.getElementById("recent-registrations-body").innerHTML = recent.map((m) => `
            <tr>
                <td>
                    <strong>${FitSyncUI.escapeHtml(m.name)}</strong>
                    <div style="font-size:0.76rem;color:var(--text-muted);">${FitSyncUI.escapeHtml(m.email)}</div>
                </td>
                <td><span class="badge badge-purple">${FitSyncUI.escapeHtml(m.plan)}</span></td>
                <td>${FitSyncUI.escapeHtml(getTrainerName(m.trainerId))}</td>
                <td>${FitSyncUI.escapeHtml(m.joinedDate)}</td>
                <td>${FitSyncUI.statusBadge(m.status)}</td>
            </tr>
        `).join("");
    }

    function renderMembers() {
        const query = (document.getElementById("member-search-input").value || "").trim().toLowerCase();
        const statusFilter = document.getElementById("member-status-filter").value;

        const filtered = state.members.filter((m) => {
            const matchesStatus = statusFilter === "All" || m.status === statusFilter;
            const matchesQuery = !query ||
                m.name.toLowerCase().includes(query) ||
                m.email.toLowerCase().includes(query) ||
                m.phone.toLowerCase().includes(query);
            return matchesStatus && matchesQuery;
        });

        const tbody = document.getElementById("members-table-body");
        if (!filtered.length) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:28px;">No matching members found.</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map((m) => `
            <tr>
                <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div class="avatar">${FitSyncUI.initials(m.name)}</div>
                        <div>
                            <strong>${FitSyncUI.escapeHtml(m.name)}</strong>
                            <div style="font-size:0.75rem;color:var(--text-muted);">${FitSyncUI.escapeHtml(m.id)}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div>${FitSyncUI.escapeHtml(m.email)}</div>
                    <div style="font-size:0.76rem;color:var(--text-muted);">${FitSyncUI.escapeHtml(m.phone)}</div>
                </td>
                <td><span class="badge badge-purple">${FitSyncUI.escapeHtml(m.plan)}</span></td>
                <td>${FitSyncUI.escapeHtml(getTrainerName(m.trainerId))}</td>
                <td>${FitSyncUI.escapeHtml(m.expiryDate)}</td>
                <td>${FitSyncUI.statusBadge(m.status)}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-secondary btn-sm" data-edit-member="${FitSyncUI.escapeHtml(m.id)}">Edit</button>
                        <button class="btn btn-danger btn-sm" data-delete-member="${FitSyncUI.escapeHtml(m.id)}">Delete</button>
                    </div>
                </td>
            </tr>
        `).join("");
    }

    function renderTrainers() {
        document.getElementById("trainers-grid").innerHTML = state.trainers.map((t) => {
            const assigned = state.members.filter((m) => m.trainerId === t.id);
            return `
                <div class="card trainer-card">
                    <div class="trainer-top">
                        <div class="trainer-meta">
                            <div class="avatar avatar-lg">${FitSyncUI.initials(t.name)}</div>
                            <div>
                                <div class="card-title">${FitSyncUI.escapeHtml(t.name)}</div>
                                <div class="card-subtitle">${FitSyncUI.escapeHtml(t.specialization)}</div>
                            </div>
                        </div>
                        ${FitSyncUI.statusBadge(t.availability)}
                    </div>
                    <div style="display:flex;gap:16px;font-size:0.84rem;color:var(--text-secondary);flex-wrap:wrap;">
                        <span><strong>Schedule:</strong> ${FitSyncUI.escapeHtml(t.schedule)}</span>
                        <span><strong>Experience:</strong> ${FitSyncUI.escapeHtml(t.experience)}</span>
                    </div>
                    <div>
                        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px;">
                            Assigned Members (${assigned.length})
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            ${assigned.length
                                ? assigned.map((m) => `<span class="badge badge-info">${FitSyncUI.escapeHtml(m.name)}</span>`).join("")
                                : `<span style="font-size:0.82rem;color:var(--text-muted);">No members assigned</span>`}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderPlans() {
        document.getElementById("plans-grid").innerHTML = state.membershipPlans.map((plan) => {
            const subscriberCount = state.members.filter((m) => m.plan === plan.name).length;
            return `
                <div class="card plan-card ${plan.featured ? "featured" : ""}">
                    <div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                            <div class="card-title">${FitSyncUI.escapeHtml(plan.name)} Plan</div>
                            ${plan.featured ? `<span class="badge badge-purple">Most Popular</span>` : ""}
                        </div>
                        <div class="plan-price">${FitSyncUI.formatCurrency(plan.price)} <span>/ ${FitSyncUI.escapeHtml(plan.duration)}</span></div>
                        <p class="card-subtitle" style="margin-bottom:16px;">${FitSyncUI.escapeHtml(plan.tagline)}</p>
                        <ul class="plan-features">
                            ${plan.features.map((f) => `
                                <li>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
                                    <span>${FitSyncUI.escapeHtml(f)}</span>
                                </li>
                            `).join("")}
                        </ul>
                    </div>
                    <div style="padding-top:14px;border-top:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;">
                        <span style="font-size:0.84rem;color:var(--text-secondary);">Active demo subscribers</span>
                        <span class="badge badge-info">${subscriberCount} Members</span>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderWorkouts() {
        const categories = ["All", ...new Set(state.workouts.map((w) => w.category))];
        document.getElementById("workout-category-tabs").innerHTML = categories.map((cat) => `
            <button type="button" class="pill-tab ${activeWorkoutCategory === cat ? "active" : ""}" data-workout-cat="${FitSyncUI.escapeHtml(cat)}">
                ${FitSyncUI.escapeHtml(cat)}
            </button>
        `).join("");

        const list = activeWorkoutCategory === "All"
            ? state.workouts
            : state.workouts.filter((w) => w.category === activeWorkoutCategory);

        document.getElementById("workouts-table-body").innerHTML = list.map((w) => `
            <tr>
                <td><strong>${FitSyncUI.escapeHtml(w.name)}</strong></td>
                <td><span class="badge badge-purple">${FitSyncUI.escapeHtml(w.category)}</span></td>
                <td>${FitSyncUI.escapeHtml(w.sets)} sets</td>
                <td>${FitSyncUI.escapeHtml(w.reps)}</td>
                <td>${FitSyncUI.escapeHtml(w.rest)}</td>
                <td>${FitSyncUI.escapeHtml(w.focus)}</td>
            </tr>
        `).join("");
    }

    function renderAttendance() {
        const todayRecords = state.attendanceRecords.filter((a) => a.date === getTodayDateString());
        document.getElementById("today-checkin-badge").textContent = `${todayRecords.length} Checked In Today`;

        document.getElementById("checkin-member-select").innerHTML = state.members.map((m) => `
            <option value="${FitSyncUI.escapeHtml(m.id)}">${FitSyncUI.escapeHtml(m.name)} (${FitSyncUI.escapeHtml(m.status)})</option>
        `).join("");

        document.getElementById("attendance-table-body").innerHTML = state.attendanceRecords.map((a) => `
            <tr>
                <td><span style="font-family:monospace;color:var(--text-muted);">${FitSyncUI.escapeHtml(a.id)}</span></td>
                <td><strong>${FitSyncUI.escapeHtml(a.memberName)}</strong></td>
                <td>${FitSyncUI.escapeHtml(a.date)}</td>
                <td>${FitSyncUI.escapeHtml(a.time)}</td>
                <td><span class="badge badge-info">${FitSyncUI.escapeHtml(a.session)}</span></td>
                <td>${FitSyncUI.statusBadge(a.status)}</td>
            </tr>
        `).join("");
    }

    function renderSubscriptions() {
        const active = state.members.filter((m) => m.status === "Active");
        const expiring = state.members.filter((m) => m.status === "Expiring" || m.status === "Expired");

        const cards = [
            { label: "Active Subscriptions", value: active.length, meta: "In good standing" },
            { label: "Expiring Soon", value: state.members.filter((m) => m.status === "Expiring").length, meta: "Due within 14 days" },
            { label: "Expired / Overdue", value: state.members.filter((m) => m.status === "Expired").length, meta: "Needs renewal" },
            { label: "Projected Monthly MRR", value: FitSyncUI.formatCurrency(computeMonthlyRevenue()), meta: "Demo calculation" }
        ];

        document.getElementById("subscription-kpis").innerHTML = cards.map((c) => `
            <div class="card kpi-card">
                <div class="kpi-label">${FitSyncUI.escapeHtml(c.label)}</div>
                <div class="kpi-value" style="margin-top:8px;">${FitSyncUI.escapeHtml(c.value)}</div>
                <div class="kpi-meta">${FitSyncUI.escapeHtml(c.meta)}</div>
            </div>
        `).join("");

        document.getElementById("expiring-subs-body").innerHTML = expiring.length
            ? expiring.map((m) => `
                <tr>
                    <td><strong>${FitSyncUI.escapeHtml(m.name)}</strong></td>
                    <td>${FitSyncUI.escapeHtml(m.plan)}</td>
                    <td>${FitSyncUI.escapeHtml(m.expiryDate)}</td>
                    <td>${FitSyncUI.statusBadge(m.status)}</td>
                    <td>
                        <div class="action-btns">
                            <button class="btn btn-secondary btn-sm" data-remind-sub="${FitSyncUI.escapeHtml(m.id)}">Remind</button>
                            <button class="btn btn-primary btn-sm" data-renew-sub="${FitSyncUI.escapeHtml(m.id)}">Renew</button>
                        </div>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="5" style="text-align:center;padding:24px;">All subscriptions are up to date!</td></tr>`;

        document.getElementById("active-subs-body").innerHTML = active.map((m) => `
            <tr>
                <td><strong>${FitSyncUI.escapeHtml(m.name)}</strong></td>
                <td><span class="badge badge-purple">${FitSyncUI.escapeHtml(m.plan)}</span></td>
                <td>${FitSyncUI.escapeHtml(m.expiryDate)}</td>
                <td>${FitSyncUI.statusBadge(m.status)}</td>
            </tr>
        `).join("");
    }

    function renderAll() {
        renderOverview();
        renderMembers();
        renderTrainers();
        renderPlans();
        renderWorkouts();
        renderAttendance();
        renderSubscriptions();
    }

    // Modal helpers
    const memberModal = document.getElementById("member-modal");
    const workoutModal = document.getElementById("workout-modal");

    function populateTrainerSelect() {
        document.getElementById("m-trainer").innerHTML = state.trainers.map((t) => `
            <option value="${FitSyncUI.escapeHtml(t.id)}">${FitSyncUI.escapeHtml(t.name)}</option>
        `).join("");
    }

    function openMemberModal(member = null) {
        populateTrainerSelect();
        document.getElementById("member-modal-title").textContent = member ? "Edit Member" : "Add New Member";
        document.getElementById("edit-member-id").value = member ? member.id : "";
        document.getElementById("m-name").value = member ? member.name : "";
        document.getElementById("m-email").value = member ? member.email : "";
        document.getElementById("m-phone").value = member ? member.phone : "";
        document.getElementById("m-plan").value = member ? member.plan : "Monthly";
        document.getElementById("m-trainer").value = member ? member.trainerId : state.trainers[0].id;
        document.getElementById("m-status").value = member ? member.status : "Active";
        document.getElementById("m-expiry").value = member ? member.expiryDate : "2027-01-13";
        memberModal.classList.add("open");
    }

    function bindEvents() {
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.addEventListener("click", () => switchSection(btn.dataset.section));
        });

        document.getElementById("goto-members-btn").addEventListener("click", () => switchSection("members"));

        document.getElementById("member-search-input").addEventListener("input", renderMembers);
        document.getElementById("member-status-filter").addEventListener("change", renderMembers);

        document.getElementById("add-member-btn").addEventListener("click", () => openMemberModal());
        document.getElementById("close-member-modal").addEventListener("click", () => memberModal.classList.remove("open"));
        document.getElementById("cancel-member-modal").addEventListener("click", () => memberModal.classList.remove("open"));

        document.getElementById("member-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const existingId = document.getElementById("edit-member-id").value;
            const payload = {
                name: document.getElementById("m-name").value.trim(),
                email: document.getElementById("m-email").value.trim(),
                phone: document.getElementById("m-phone").value.trim(),
                plan: document.getElementById("m-plan").value,
                trainerId: document.getElementById("m-trainer").value,
                status: document.getElementById("m-status").value,
                expiryDate: document.getElementById("m-expiry").value
            };

            if (existingId) {
                state.members = state.members.map((m) => (m.id === existingId ? { ...m, ...payload } : m));
                FitSyncUI.showToast(`Updated member ${payload.name} (demo state).`);
            } else {
                const newId = "M-" + (101 + state.members.length + Math.floor(Math.random() * 90));
                state.members.push({
                    id: newId,
                    ...payload,
                    joinedDate: getTodayDateString(),
                    goal: "General Fitness",
                    streakDays: 1,
                    completedExercises: []
                });
                FitSyncUI.showToast(`Added ${payload.name} to demo members.`);
            }
            FitSyncStore.saveState(state);
            memberModal.classList.remove("open");
            renderAll();
        });

        document.getElementById("members-table-body").addEventListener("click", (e) => {
            const editBtn = e.target.closest("[data-edit-member]");
            const delBtn = e.target.closest("[data-delete-member]");
            if (editBtn) {
                const member = state.members.find((m) => m.id === editBtn.dataset.editMember);
                if (member) openMemberModal(member);
            } else if (delBtn) {
                const id = delBtn.dataset.deleteMember;
                const member = state.members.find((m) => m.id === id);
                if (member && confirm(`Remove ${member.name} from demo data?`)) {
                    state.members = state.members.filter((m) => m.id !== id);
                    FitSyncStore.saveState(state);
                    renderAll();
                    FitSyncUI.showToast(`Removed ${member.name}.`);
                }
            }
        });

        document.getElementById("workout-category-tabs").addEventListener("click", (e) => {
            const tab = e.target.closest("[data-workout-cat]");
            if (!tab) return;
            activeWorkoutCategory = tab.dataset.workoutCat;
            renderWorkouts();
        });

        document.getElementById("add-workout-btn").addEventListener("click", () => workoutModal.classList.add("open"));
        document.getElementById("close-workout-modal").addEventListener("click", () => workoutModal.classList.remove("open"));
        document.getElementById("cancel-workout-modal").addEventListener("click", () => workoutModal.classList.remove("open"));

        document.getElementById("workout-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.workouts.push({
                id: "ex-" + (state.workouts.length + 1),
                name: document.getElementById("w-name").value.trim(),
                category: document.getElementById("w-category").value,
                focus: document.getElementById("w-focus").value.trim(),
                sets: Number(document.getElementById("w-sets").value),
                reps: document.getElementById("w-reps").value.trim(),
                rest: "75s"
            });
            FitSyncStore.saveState(state);
            workoutModal.classList.remove("open");
            e.target.reset();
            renderWorkouts();
            FitSyncUI.showToast("Exercise added to demo workout library.");
        });

        document.getElementById("checkin-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const memberId = document.getElementById("checkin-member-select").value;
            const session = document.getElementById("checkin-session-select").value;
            const member = state.members.find((m) => m.id === memberId);
            if (!member) return;

            const now = new Date();
            const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
            state.attendanceRecords.unshift({
                id: "A-" + (501 + state.attendanceRecords.length),
                memberId: member.id,
                memberName: member.name,
                date: getTodayDateString(),
                time: timeStr,
                session,
                status: "Checked In"
            });
            // Bump Sunday / latest bar in weekly chart for visual feedback
            state.weeklyAttendance[state.weeklyAttendance.length - 1].value += 1;
            FitSyncStore.saveState(state);
            renderAll();
            FitSyncUI.showToast(`Checked in ${member.name} for ${session}.`);
        });

        document.getElementById("expiring-subs-body").addEventListener("click", (e) => {
            const remindBtn = e.target.closest("[data-remind-sub]");
            const renewBtn = e.target.closest("[data-renew-sub]");
            if (remindBtn) {
                const m = state.members.find((x) => x.id === remindBtn.dataset.remindSub);
                if (m) FitSyncUI.showToast(`Demo renewal reminder queued for ${m.name} (${m.email}).`);
            } else if (renewBtn) {
                const m = state.members.find((x) => x.id === renewBtn.dataset.renewSub);
                if (m) {
                    m.status = "Active";
                    m.expiryDate = "2027-03-13";
                    FitSyncStore.saveState(state);
                    renderAll();
                    FitSyncUI.showToast(`Renewed ${m.name}'s ${m.plan} subscription (demo).`);
                }
            }
        });

        // AI Chat
        const chatBox = document.getElementById("admin-chat-messages");
        const chatInput = document.getElementById("admin-chat-input");

        function sendAdminPrompt(text) {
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
                reply.textContent = FitSyncUI.generateAiDemoReply(clean, "admin");
                chatBox.appendChild(reply);
                chatBox.scrollTop = chatBox.scrollHeight;
            }, 320);
        }

        document.getElementById("admin-chat-form").addEventListener("submit", (e) => {
            e.preventDefault();
            sendAdminPrompt(chatInput.value);
            chatInput.value = "";
        });

        document.getElementById("ai-quick-prompts").addEventListener("click", (e) => {
            const chip = e.target.closest("[data-prompt]");
            if (chip) sendAdminPrompt(chip.dataset.prompt);
        });

        document.getElementById("reset-demo-btn").addEventListener("click", () => {
            state = FitSyncStore.resetState();
            renderAll();
            FitSyncUI.showToast("Demo data reset to initial state.");
        });
    }

    FitSyncUI.setupMobileSidebar();
    FitSyncAPI.checkHealth();
    renderAll();
    bindEvents();
})();

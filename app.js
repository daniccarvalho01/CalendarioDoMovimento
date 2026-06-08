const SUPABASE_CONFIG_KEY = "calendarioMovimento:supabase";
const DEFAULT_SUPABASE_CONFIG = {
  url: "https://qcqaivwzamavptnycfja.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjcWFpdnd6YW1hdnB0bnljZmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2MzA2NDYsImV4cCI6MjA5NjY0Nn0.-FQAMNloEsrNqANZvHaMHmEturMjwIWIg6d5OBo4J7E",
};
const colors = ["#77a9bf", "#2f7d6d", "#f2b84b", "#e76f51", "#9f8ac4", "#ef8fb3"];

const state = {
  supabase: null,
  user: null,
  profile: null,
  kids: [],
  selectedKidId: "",
  currentMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selectedColor: colors[0],
  authRole: "parent",
  view: "parent",
  patientSearch: "",
};

const els = {
  authView: document.querySelector("#authView"),
  appContent: document.querySelector("#appContent"),
  supabaseConfigForm: document.querySelector("#supabaseConfigForm"),
  supabaseUrl: document.querySelector("#supabaseUrl"),
  supabaseAnonKey: document.querySelector("#supabaseAnonKey"),
  authForm: document.querySelector("#authForm"),
  localFileWarning: document.querySelector("#localFileWarning"),
  parentRoleButton: document.querySelector("#parentRoleButton"),
  bothRoleButton: document.querySelector("#bothRoleButton"),
  doctorRoleButton: document.querySelector("#doctorRoleButton"),
  clinicNameLabel: document.querySelector("#clinicNameLabel"),
  clinicCodeLabel: document.querySelector("#clinicCodeLabel"),
  clinicName: document.querySelector("#clinicName"),
  clinicCode: document.querySelector("#clinicCode"),
  authName: document.querySelector("#authName"),
  authEmail: document.querySelector("#authEmail"),
  authPassword: document.querySelector("#authPassword"),
  signupButton: document.querySelector("#signupButton"),
  authMessage: document.querySelector("#authMessage"),
  sessionLabel: document.querySelector("#sessionLabel"),
  parentMode: document.querySelector("#parentMode"),
  doctorMode: document.querySelector("#doctorMode"),
  parentView: document.querySelector("#parentView"),
  doctorView: document.querySelector("#doctorView"),
  logoutButton: document.querySelector("#logoutButton"),
  kidForm: document.querySelector("#kidForm"),
  kidId: document.querySelector("#kidId"),
  kidName: document.querySelector("#kidName"),
  kidWeight: document.querySelector("#kidWeight"),
  kidHeight: document.querySelector("#kidHeight"),
  guardianName: document.querySelector("#guardianName"),
  guardianPhone: document.querySelector("#guardianPhone"),
  kidGoal: document.querySelector("#kidGoal"),
  kidPrize: document.querySelector("#kidPrize"),
  kidList: document.querySelector("#kidList"),
  swatches: document.querySelector("#swatches"),
  avatarPreview: document.querySelector("#avatarPreview"),
  newKidButton: document.querySelector("#newKidButton"),
  calendarTitle: document.querySelector("#calendarTitle"),
  selectedKidLabel: document.querySelector("#selectedKidLabel"),
  printHeader: document.querySelector("#printHeader"),
  printCalendarButton: document.querySelector("#printCalendarButton"),
  calendarGrid: document.querySelector("#calendarGrid"),
  statusStrip: document.querySelector("#statusStrip"),
  prevMonth: document.querySelector("#prevMonth"),
  nextMonth: document.querySelector("#nextMonth"),
  coachMessage: document.querySelector("#coachMessage"),
  insights: document.querySelector("#insights"),
  notifyButton: document.querySelector("#notifyButton"),
  patientSearch: document.querySelector("#patientSearch"),
  doctorSummary: document.querySelector("#doctorSummary"),
  doctorList: document.querySelector("#doctorList"),
  doctorSelectedLabel: document.querySelector("#doctorSelectedLabel"),
  doctorDetailTitle: document.querySelector("#doctorDetailTitle"),
  doctorDetail: document.querySelector("#doctorDetail"),
  doctorNoteForm: document.querySelector("#doctorNoteForm"),
  doctorNote: document.querySelector("#doctorNote"),
  openFamilyButton: document.querySelector("#openFamilyButton"),
  exportReportButton: document.querySelector("#exportReportButton"),
  reportText: document.querySelector("#reportText"),
  doctorClinicInfo: document.querySelector("#doctorClinicInfo"),
  kidItemTemplate: document.querySelector("#kidItemTemplate"),
  patientItemTemplate: document.querySelector("#patientItemTemplate"),
};

function setAuthMessage(message, isError = false) {
  els.authMessage.textContent = message;
  els.authMessage.classList.toggle("is-error", isError);
}

function showCloudConfig(message) {
  els.supabaseConfigForm.classList.remove("is-hidden");
  setAuthMessage(message, true);
}

function hideCloudConfig() {
  els.supabaseConfigForm.classList.add("is-hidden");
}

function handleCloudError(error) {
  const message = error?.message || String(error || "");
  const lower = message.toLowerCase();

  if (lower.includes("failed to fetch") || lower.includes("invalid api key") || lower.includes("jwt")) {
    showCloudConfig("Não consegui conectar ao Supabase. Confira a URL e a anon key.");
    return;
  }

  if (lower.includes("profiles") || lower.includes("children") || lower.includes("relation")) {
    hideCloudConfig();
    setAuthMessage("Conectei ao Supabase, mas falta rodar o arquivo supabase-schema.sql no SQL Editor.", true);
    return;
  }

  hideCloudConfig();
  setAuthMessage(message || "Não consegui concluir a conexão com a nuvem.", true);
}

function getSupabaseConfig() {
  try {
    return {
      ...DEFAULT_SUPABASE_CONFIG,
      ...JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || "{}"),
    };
  } catch {
    return DEFAULT_SUPABASE_CONFIG;
  }
}

function saveSupabaseConfig(url, anonKey) {
  localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url, anonKey }));
}

function initSupabase() {
  const config = getSupabaseConfig();
  els.supabaseUrl.value = config.url || "";
  els.supabaseAnonKey.value = config.anonKey || "";

  if (!config.url || !config.anonKey) {
    showCloudConfig("A configuração da nuvem está incompleta. Preencha a URL e a anon key.");
    return false;
  }

  if (!window.supabase) {
    hideCloudConfig();
    setAuthMessage("Não consegui carregar a biblioteca do Supabase. Verifique sua conexão com a internet e recarregue a página.", true);
    return false;
  }

  state.supabase = window.supabase.createClient(config.url, config.anonKey);
  hideCloudConfig();
  return true;
}

function switchAuthRole(role) {
  state.authRole = role;
  els.parentRoleButton.classList.toggle("is-active", role === "parent");
  els.bothRoleButton.classList.toggle("is-active", role === "both");
  els.doctorRoleButton.classList.toggle("is-active", role === "doctor");
  els.clinicNameLabel.classList.toggle("is-hidden", role === "parent");
  els.clinicCodeLabel.classList.toggle("is-hidden", role !== "parent");
}

async function boot() {
  els.localFileWarning.classList.toggle("is-hidden", location.protocol !== "file:");
  renderSwatches();
  if (!initSupabase()) {
    showAuth();
    return;
  }

  try {
    const { data, error } = await state.supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      hideCloudConfig();
      showAuth();
      return;
    }

    state.user = data.session.user;
    await ensureProfile();
    await loadCloudData();
    showAppForRole();
  } catch (error) {
    showAuth();
    handleCloudError(error);
  }
}

function showAuth() {
  els.authView.classList.remove("is-hidden");
  els.appContent.classList.add("is-hidden");
}

function showAppForRole() {
  els.authView.classList.add("is-hidden");
  els.appContent.classList.remove("is-hidden");
  const role = state.profile?.role;
  const name = state.profile?.full_name || state.user?.email || "";
  const roleLabel = role === "doctor" ? "Pediatra" : role === "both" ? "Pediatra e responsável" : "Responsável";
  els.sessionLabel.textContent = `${roleLabel} · ${name}`;

  els.parentMode.classList.toggle("is-hidden", role === "doctor");
  els.doctorMode.classList.toggle("is-hidden", role === "parent");
  els.openFamilyButton.classList.add("is-hidden");

  if (role === "doctor") {
    switchView("doctor");
  } else {
    switchView("parent");
  }
}

async function ensureProfile() {
  const { data: existing, error } = await state.supabase
    .from("profiles")
    .select("id, role, full_name, clinic_id, clinics(name)")
    .eq("id", state.user.id)
    .maybeSingle();

  if (error) throw error;
  if (existing) {
    let profile = existing;
    if (state.authRole === "both" && existing.role !== "both") {
      const { data: upgradedProfile, error: upgradeError } = await state.supabase
        .from("profiles")
        .update({ role: "both" })
        .eq("id", state.user.id)
        .select("id, role, full_name, clinic_id, clinics(name)")
        .single();
      if (upgradeError) throw upgradeError;
      profile = upgradedProfile;
    }
    state.profile = {
      ...profile,
      clinicName: profile.clinics?.name || "",
    };
    return;
  }

  const role = state.user.user_metadata?.role || state.authRole;
  const fullName = els.authName.value.trim() || state.user.user_metadata?.full_name || state.user.email;
  let clinicId = els.clinicCode.value.trim();
  let clinicName = "";

  if (role === "doctor" || role === "both") {
    const { data: clinic, error: clinicError } = await state.supabase
      .from("clinics")
      .insert({ name: els.clinicName.value.trim() || "Clínica sem nome", owner_id: state.user.id })
      .select("id, name")
      .single();
    if (clinicError) throw clinicError;
    clinicId = clinic.id;
    clinicName = clinic.name;
  }

  if (role === "parent" && !clinicId) {
    throw new Error("Informe o código da clínica para vincular a família ao pediatra.");
  }

  const { data: profile, error: profileError } = await state.supabase
    .from("profiles")
    .insert({ id: state.user.id, role, full_name: fullName, clinic_id: clinicId })
    .select("id, role, full_name, clinic_id")
    .single();

  if (profileError) throw profileError;
  state.profile = { ...profile, clinicName };
}

async function signIn(event) {
  event.preventDefault();
  if (!state.supabase && !initSupabase()) return;
  setAuthMessage("Entrando...");

  const { data, error } = await state.supabase.auth.signInWithPassword({
    email: els.authEmail.value.trim(),
    password: els.authPassword.value,
  });

  if (error) {
    handleCloudError(error);
    return;
  }

  state.user = data.user;
  try {
    await ensureProfile();
    await loadCloudData();
    showAppForRole();
    setAuthMessage("");
  } catch (profileError) {
    handleCloudError(profileError);
  }
}

async function signUp() {
  if (!state.supabase && !initSupabase()) return;
  if (state.authRole === "parent" && !els.clinicCode.value.trim()) {
    setAuthMessage("Para criar acesso como responsável, informe o código da clínica.", true);
    return;
  }

  setAuthMessage("Criando acesso...");
  const { data, error } = await state.supabase.auth.signUp({
    email: els.authEmail.value.trim(),
    password: els.authPassword.value,
    options: {
      data: {
        full_name: els.authName.value.trim(),
        role: state.authRole,
      },
    },
  });

  if (error) {
    handleCloudError(error);
    return;
  }

  if (!data.session) {
    setAuthMessage("Cadastro criado. Confirme o e-mail e depois faça login.");
    return;
  }

  state.user = data.user;
  try {
    await ensureProfile();
    await loadCloudData();
    showAppForRole();
  } catch (profileError) {
    handleCloudError(profileError);
  }
}

async function logout() {
  if (state.supabase) await state.supabase.auth.signOut();
  state.user = null;
  state.profile = null;
  state.kids = [];
  state.selectedKidId = "";
  showAuth();
}

async function loadCloudData() {
  if (!state.profile) return;
  const query = state.supabase
    .from("children")
    .select("*, activity_days(day, status)")
    .order("name", { ascending: true });

  if (state.profile.role === "parent") {
    query.eq("parent_id", state.user.id);
  } else {
    query.eq("clinic_id", state.profile.clinic_id);
  }

  const { data, error } = await query;
  if (error) {
    setAuthMessage(error.message, true);
    return;
  }

  state.kids = (data || []).map(fromCloudKid);
  state.selectedKidId = state.kids[0]?.id || "";
  fillKidForm(getSelectedKid());
  render();
}

function fromCloudKid(row) {
  return {
    id: row.id,
    name: row.name || "",
    weight: Number(row.weight) || 0,
    height: Number(row.height) || 0,
    guardianName: row.guardian_name || "",
    guardianPhone: row.guardian_phone || "",
    goal: row.goal || "30 minutos por dia",
    prize: row.prize || "",
    color: row.color || colors[0],
    pediatricNote: row.pediatric_note || "",
    parentId: row.parent_id,
    clinicId: row.clinic_id,
    days: Object.fromEntries((row.activity_days || []).map((item) => [item.day, item.status])),
  };
}

function getSelectedKid() {
  return state.kids.find((kid) => kid.id === state.selectedKidId) || null;
}

function parentKids() {
  if (!state.user) return [];
  return state.kids.filter((kid) => kid.parentId === state.user.id);
}

function toKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function bmi(weight, heightCm) {
  const height = Number(heightCm) / 100;
  if (!height) return 0;
  return Number(weight) / (height * height);
}

function bmiLabel(value) {
  if (!value) return "sem IMC";
  if (value < 14) return "acompanhar ganho de peso";
  if (value < 18.5) return "faixa ativa";
  if (value < 25) return "atenção leve";
  return "acompanhar com o pediatra";
}

function streakFor(kid, until = new Date()) {
  let streak = 0;
  let cursor = new Date(until.getFullYear(), until.getMonth(), until.getDate());
  while (kid.days[toKey(cursor)] === "done") {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function activeStreakFor(kid) {
  const today = new Date();
  const todayStatus = kid.days[toKey(today)];
  if (todayStatus === "done") return streakFor(kid, today);
  if (todayStatus === "missed" || todayStatus === "locked") return 0;
  return streakFor(kid, addDays(today, -1));
}

function monthEntries(kid) {
  const year = state.currentMonth.getFullYear();
  const month = state.currentMonth.getMonth();
  return Object.entries(kid.days).filter(([key]) => {
    const date = fromKey(key);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

function monthStats(kid) {
  const entries = monthEntries(kid);
  const done = entries.filter(([, value]) => value === "done").length;
  const missed = entries.filter(([, value]) => value === "missed").length;
  const locked = entries.filter(([, value]) => value === "locked").length;
  const tracked = done + missed + locked;
  return { done, missed, locked, tracked, adherence: tracked ? Math.round((done / tracked) * 100) : 0 };
}

function applyMissPenalty(kid, date) {
  kid.days[toKey(addDays(date, 1))] = "locked";
}

async function persistDay(kid, key) {
  const status = kid.days[key];
  if (!status) {
    await state.supabase.from("activity_days").delete().eq("child_id", kid.id).eq("day", key);
    return;
  }
  await state.supabase.from("activity_days").upsert(
    { child_id: kid.id, day: key, status },
    { onConflict: "child_id,day" }
  );
}

async function toggleDay(kid, key) {
  if (!kid || !["parent", "both"].includes(state.profile?.role)) return;
  const current = kid.days[key];
  const date = fromKey(key);
  const tomorrowKey = toKey(addDays(date, 1));

  if (current === "done") {
    kid.days[key] = "missed";
    applyMissPenalty(kid, date);
    await persistDay(kid, key);
    await persistDay(kid, tomorrowKey);
  } else if (current === "missed" || current === "locked") {
    delete kid.days[key];
    await persistDay(kid, key);
  } else {
    kid.days[key] = "done";
    await persistDay(kid, key);
  }
  render();
}

function switchView(view) {
  const role = state.profile?.role;
  const nextView = role === "both" ? view : role === "doctor" ? "doctor" : "parent";
  if (view !== nextView) return;
  state.view = nextView;
  if (nextView === "parent" && state.profile?.role === "both") {
    const ownKids = parentKids();
    const selected = getSelectedKid();
    if (!selected || selected.parentId !== state.user.id) {
      state.selectedKidId = ownKids[0]?.id || "";
      fillKidForm(getSelectedKid());
    }
  }
  els.parentView.classList.toggle("is-hidden", nextView !== "parent");
  els.doctorView.classList.toggle("is-hidden", nextView !== "doctor");
  els.parentMode.classList.toggle("is-active", nextView === "parent");
  els.doctorMode.classList.toggle("is-active", nextView === "doctor");
  render();
}

function renderSwatches() {
  els.swatches.innerHTML = "";
  colors.forEach((color) => {
    const button = document.createElement("button");
    button.className = "swatch";
    button.type = "button";
    button.style.backgroundColor = color;
    button.title = "Cor do bonequinho";
    button.setAttribute("aria-label", "Cor do bonequinho");
    if (color === state.selectedColor) button.classList.add("is-selected");
    button.addEventListener("click", () => {
      state.selectedColor = color;
      els.avatarPreview.style.backgroundColor = color;
      renderSwatches();
    });
    els.swatches.append(button);
  });
  els.avatarPreview.style.backgroundColor = state.selectedColor;
}

function renderKidList() {
  els.kidList.innerHTML = "";
  const kids = state.profile?.role === "both" ? parentKids() : state.kids;
  kids.forEach((kid) => {
    const item = els.kidItemTemplate.content.firstElementChild.cloneNode(true);
    item.classList.toggle("is-active", kid.id === state.selectedKidId);
    item.querySelector(".mini-avatar").style.backgroundColor = kid.color;
    item.querySelector("strong").textContent = kid.name;
    const value = bmi(kid.weight, kid.height);
    item.querySelector("small").textContent = `IMC ${value.toFixed(1)} · ${kid.guardianName || "responsável não informado"}`;
    item.addEventListener("click", () => selectKid(kid.id));
    els.kidList.append(item);
  });
}

function selectKid(id) {
  state.selectedKidId = id;
  fillKidForm(getSelectedKid());
  render();
}

function fillKidForm(kid) {
  els.kidId.value = kid?.id || "";
  els.kidName.value = kid?.name || "";
  els.kidWeight.value = kid?.weight || "";
  els.kidHeight.value = kid?.height || "";
  els.guardianName.value = kid?.guardianName || state.profile?.full_name || "";
  els.guardianPhone.value = kid?.guardianPhone || "";
  els.kidGoal.value = kid?.goal || "";
  els.kidPrize.value = kid?.prize || "";
  state.selectedColor = kid?.color || colors[0];
  renderSwatches();
}

function renderStatus(kid) {
  if (!kid) {
    els.statusStrip.innerHTML = "";
    els.printHeader.innerHTML = "";
    return;
  }
  const stats = monthStats(kid);
  const streak = activeStreakFor(kid);
  const rewardText = streak >= 6 ? "prêmio liberado" : `${6 - (streak % 6)} para prêmio`;
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(state.currentMonth);
  els.statusStrip.innerHTML = `
    <div class="stat"><strong>${streak}</strong><span>dias seguidos</span></div>
    <div class="stat"><strong>${stats.adherence}%</strong><span>adesão do mês</span></div>
    <div class="stat"><strong>${rewardText}</strong><span>${kid.prize || "combine o prêmio"}</span></div>
  `;
  els.printHeader.innerHTML = `
    <p class="eyebrow">Calendário do Movimento</p>
    <h2>${kid.name} · ${monthName}</h2>
    <div class="print-meta">
      <span><strong>Responsável:</strong> ${kid.guardianName || "não informado"}</span>
      <span><strong>Meta:</strong> ${kid.goal || "30 minutos por dia"}</span>
      <span><strong>Prêmio:</strong> ${kid.prize || "a combinar"}</span>
    </div>
    <div class="print-legend">
      <span><b class="legend-done"></b> Exercício feito</span>
      <span><b class="legend-missed"></b> Falhou</span>
      <span><b class="legend-locked"></b> Sem telas</span>
    </div>
  `;
}

function renderCalendar() {
  const kid = getSelectedKid();
  const formatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
  els.calendarTitle.textContent = formatter.format(state.currentMonth);
  els.selectedKidLabel.textContent = kid ? kid.name : "Nenhuma criança selecionada";
  els.calendarGrid.innerHTML = "";

  const firstDay = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth(), 1);
  const daysInMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() + 1, 0).getDate();
  for (let i = 0; i < firstDay.getDay(); i += 1) {
    const empty = document.createElement("div");
    empty.className = "day is-empty";
    els.calendarGrid.append(empty);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth(), day);
    const key = toKey(date);
    const value = kid?.days[key] || "";
    const button = document.createElement("button");
    button.className = `day ${value ? `is-${value}` : ""}`;
    button.type = "button";
    button.disabled = !kid || !["parent", "both"].includes(state.profile?.role);
    button.innerHTML = `
      <span class="day-number">${day}</span>
      <span class="face" aria-hidden="true"></span>
      <span class="day-note">${noteFor(value)}</span>
    `;
    button.addEventListener("click", () => toggleDay(kid, key));
    els.calendarGrid.append(button);
  }
}

function noteFor(value) {
  if (value === "done") return "30 min";
  if (value === "missed") return "falhou";
  if (value === "locked") return "sem telas";
  return "toque";
}

function renderCoach(kid) {
  if (!kid) {
    els.coachMessage.textContent = "Cadastre uma criança para começar o acompanhamento.";
    els.insights.innerHTML = "";
    return;
  }
  const today = kid.days[toKey(new Date())];
  const streak = activeStreakFor(kid);
  const value = bmi(kid.weight, kid.height);
  if (today === "done") {
    els.coachMessage.textContent = `${kid.name} já ganhou a carinha de hoje. Sequência atual: ${streak} dia(s).`;
  } else if (today === "locked") {
    els.coachMessage.textContent = `Hoje é dia sem telas para ${kid.name}. Amanhã a sequência começa limpa.`;
  } else {
    els.coachMessage.textContent = `Ainda dá tempo de fazer 30 minutos de movimento hoje com ${kid.name}.`;
  }
  els.insights.innerHTML = `
    <div class="insight"><strong>IMC ${value.toFixed(1)}</strong><p>${bmiLabel(value)}. Use este número só como acompanhamento; a orientação principal continua sendo do pediatra.</p></div>
    <div class="insight"><strong>Meta</strong><p>${kid.goal || "Defina uma meta simples para a família."}</p></div>
    <div class="insight"><strong>Orientação do pediatra</strong><p>${kid.pediatricNote || "Nenhuma observação registrada ainda."}</p></div>
  `;
}

function filteredKids() {
  const query = state.patientSearch.trim().toLowerCase();
  if (!query) return state.kids;
  return state.kids.filter((kid) =>
    [kid.name, kid.guardianName, kid.guardianPhone].some((value) =>
      String(value || "").toLowerCase().includes(query)
    )
  );
}

function doctorTotals() {
  const stats = state.kids.map(monthStats);
  const done = stats.reduce((sum, item) => sum + item.done, 0);
  const tracked = stats.reduce((sum, item) => sum + item.tracked, 0);
  return {
    total: state.kids.length,
    adherence: tracked ? Math.round((done / tracked) * 100) : 0,
    locked: stats.reduce((sum, item) => sum + item.locked, 0),
    rewards: state.kids.filter((kid) => activeStreakFor(kid) >= 6).length,
  };
}

function renderDoctorSummary() {
  const totals = doctorTotals();
  els.doctorSummary.innerHTML = `
    <article class="metric-card"><span>Pacientes</span><strong>${totals.total}</strong><small>crianças cadastradas</small></article>
    <article class="metric-card"><span>Adesão média</span><strong>${totals.adherence}%</strong><small>dias registrados no mês</small></article>
    <article class="metric-card"><span>Prêmios</span><strong>${totals.rewards}</strong><small>sequências completas</small></article>
    <article class="metric-card"><span>Sem telas</span><strong>${totals.locked}</strong><small>penalidades no mês</small></article>
  `;
}

function renderDoctorList() {
  els.doctorList.innerHTML = "";
  const kids = filteredKids();
  if (!kids.length) {
    els.doctorList.innerHTML = `<p class="empty-state">Nenhum paciente encontrado.</p>`;
    return;
  }
  kids.forEach((kid) => {
    const stats = monthStats(kid);
    const item = els.patientItemTemplate.content.firstElementChild.cloneNode(true);
    item.classList.toggle("is-active", kid.id === state.selectedKidId);
    item.querySelector(".mini-avatar").style.backgroundColor = kid.color;
    item.querySelector("strong").textContent = kid.name;
    item.querySelector("small").textContent = `${kid.guardianName || "Responsável não informado"} · ${stats.done} carinhas`;
    item.querySelector("b").textContent = `${stats.adherence}%`;
    item.addEventListener("click", () => selectKid(kid.id));
    els.doctorList.append(item);
  });
}

function trendBars(kid) {
  const daysInMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth(), index + 1);
    const status = kid.days[toKey(date)] || "";
    return `<span class="${status || "empty"}" title="Dia ${index + 1}: ${noteFor(status)}"></span>`;
  }).join("");
}

function renderDoctorDetail() {
  const kid = getSelectedKid();
  els.doctorClinicInfo.textContent = `Clínica: ${state.profile?.clinicName || "sem nome"} · Código para famílias: ${state.profile?.clinic_id || ""}`;
  if (!kid) {
    els.doctorSelectedLabel.textContent = "Selecione um paciente";
    els.doctorDetailTitle.textContent = "Resumo clínico";
    els.doctorDetail.innerHTML = `<p class="empty-state">Nenhum paciente vinculado à clínica ainda.</p>`;
    els.doctorNote.value = "";
    return;
  }
  const value = bmi(kid.weight, kid.height);
  const stats = monthStats(kid);
  const streak = activeStreakFor(kid);
  els.doctorSelectedLabel.textContent = kid.guardianName || "Responsável não informado";
  els.doctorDetailTitle.textContent = kid.name;
  els.doctorNote.value = kid.pediatricNote || "";
  els.doctorDetail.innerHTML = `
    <div class="detail-grid">
      <div><span>IMC</span><strong>${value.toFixed(1)}</strong><small>${bmiLabel(value)}</small></div>
      <div><span>Sequência</span><strong>${streak}</strong><small>dias ativos</small></div>
      <div><span>Adesão</span><strong>${stats.adherence}%</strong><small>${stats.done} carinhas no mês</small></div>
      <div><span>Contato</span><strong>${kid.guardianPhone || "não informado"}</strong><small>${kid.guardianName || "responsável"}</small></div>
    </div>
    <div class="trend">
      <div class="trend-head"><strong>Evolução do mês</strong><small>verde: exercício · vermelho: falha · cinza: sem telas</small></div>
      <div class="trend-bars">${trendBars(kid)}</div>
    </div>
    <div class="doctor-notes">
      <p><strong>Meta familiar:</strong> ${kid.goal || "Meta ainda não definida."}</p>
      <p><strong>Prêmio:</strong> ${kid.prize || "Prêmio ainda não definido."}</p>
    </div>
  `;
}

function generateReport() {
  const kid = getSelectedKid();
  if (!kid) {
    els.reportText.value = "Selecione um paciente para gerar o relatório.";
    return;
  }
  const stats = monthStats(kid);
  const value = bmi(kid.weight, kid.height);
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(state.currentMonth);
  els.reportText.value = [
    `Relatório de acompanhamento - ${kid.name}`,
    `Período: ${monthName}`,
    `Responsável: ${kid.guardianName || "não informado"} | Telefone: ${kid.guardianPhone || "não informado"}`,
    `Peso: ${kid.weight} kg | Altura: ${kid.height} cm | IMC: ${value.toFixed(1)} (${bmiLabel(value)})`,
    `Meta: ${kid.goal || "não definida"}`,
    `Resultado do mês: ${stats.done} dias com exercício, ${stats.missed} falha(s), ${stats.locked} dia(s) sem telas, adesão de ${stats.adherence}%.`,
    `Sequência ativa: ${activeStreakFor(kid)} dia(s).`,
    `Observação do pediatra: ${kid.pediatricNote || "sem observação registrada."}`,
  ].join("\n");
}

function renderDoctorPanel() {
  renderDoctorSummary();
  renderDoctorList();
  renderDoctorDetail();
  generateReport();
}

function render() {
  const kid = getSelectedKid();
  renderKidList();
  renderStatus(kid);
  renderCalendar();
  renderCoach(kid);
  if (["doctor", "both"].includes(state.profile?.role)) renderDoctorPanel();
}

function scheduleSoftReminder() {
  if (!("Notification" in window)) {
    alert("Este aparelho não permite notificações pelo navegador.");
    return;
  }
  Notification.requestPermission().then((permission) => {
    if (permission !== "granted") return;
    new Notification("Lembretes ativados", {
      body: "Quando o app estiver aberto, vou avisar perto do fim do dia se a carinha ainda não foi marcada.",
    });
  });
}

function printCalendar() {
  if (!getSelectedKid()) {
    alert("Selecione ou cadastre uma criança antes de imprimir o calendário.");
    return;
  }
  window.print();
}

function reminderLoop() {
  const kid = getSelectedKid();
  const hour = new Date().getHours();
  if (!kid || hour < 18 || !("Notification" in window) || Notification.permission !== "granted") return;
  if (!kid.days[toKey(new Date())]) {
    new Notification(`30 minutos para ${kid.name}`, {
      body: "O dia ainda não acabou. Uma atividade leve já pode render a carinha feliz.",
    });
  }
}

async function saveKid(event) {
  event.preventDefault();
  if (!["parent", "both"].includes(state.profile?.role)) return;
  const existingId = els.kidId.value;
  const payload = {
    name: els.kidName.value.trim(),
    weight: Number(els.kidWeight.value),
    height: Number(els.kidHeight.value),
    guardian_name: els.guardianName.value.trim(),
    guardian_phone: els.guardianPhone.value.trim(),
    goal: els.kidGoal.value.trim(),
    prize: els.kidPrize.value.trim(),
    color: state.selectedColor,
    parent_id: state.user.id,
    clinic_id: state.profile.clinic_id,
  };

  const request = existingId
    ? state.supabase.from("children").update(payload).eq("id", existingId).select("*").single()
    : state.supabase.from("children").insert(payload).select("*").single();
  const { data, error } = await request;
  if (error) {
    alert(error.message);
    return;
  }

  const existingIndex = state.kids.findIndex((kid) => kid.id === data.id);
  const kid = fromCloudKid({ ...data, activity_days: existingIndex >= 0 ? Object.entries(state.kids[existingIndex].days).map(([day, status]) => ({ day, status })) : [] });
  if (existingIndex >= 0) state.kids[existingIndex] = kid;
  else state.kids.push(kid);
  selectKid(kid.id);
}

async function saveDoctorNote(event) {
  event.preventDefault();
  if (!["doctor", "both"].includes(state.profile?.role)) return;
  const kid = getSelectedKid();
  if (!kid) return;
  const note = els.doctorNote.value.trim();
  const { error } = await state.supabase
    .from("children")
    .update({ pediatric_note: note })
    .eq("id", kid.id);
  if (error) {
    alert(error.message);
    return;
  }
  kid.pediatricNote = note;
  render();
}

els.supabaseConfigForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveSupabaseConfig(els.supabaseUrl.value.trim(), els.supabaseAnonKey.value.trim());
  initSupabase();
  setAuthMessage("Configuração salva. Agora faça login ou crie seu acesso.");
});
els.authForm.addEventListener("submit", signIn);
els.signupButton.addEventListener("click", signUp);
els.parentRoleButton.addEventListener("click", () => switchAuthRole("parent"));
els.bothRoleButton.addEventListener("click", () => switchAuthRole("both"));
els.doctorRoleButton.addEventListener("click", () => switchAuthRole("doctor"));
els.logoutButton.addEventListener("click", logout);
els.kidForm.addEventListener("submit", saveKid);
els.doctorNoteForm.addEventListener("submit", saveDoctorNote);
els.newKidButton.addEventListener("click", () => fillKidForm(null));
els.prevMonth.addEventListener("click", () => {
  state.currentMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() - 1, 1);
  render();
});
els.nextMonth.addEventListener("click", () => {
  state.currentMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() + 1, 1);
  render();
});
els.parentMode.addEventListener("click", () => switchView("parent"));
els.doctorMode.addEventListener("click", () => switchView("doctor"));
els.openFamilyButton.addEventListener("click", () => switchView("parent"));
els.exportReportButton.addEventListener("click", generateReport);
els.printCalendarButton.addEventListener("click", printCalendar);
els.patientSearch.addEventListener("input", (event) => {
  state.patientSearch = event.target.value;
  renderDoctorList();
});
els.notifyButton.addEventListener("click", scheduleSoftReminder);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("service-worker.js");
}

switchAuthRole("parent");
boot();
setInterval(reminderLoop, 60 * 60 * 1000);

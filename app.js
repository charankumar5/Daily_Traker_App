const TOTAL_DAYS = 50;
const TASKS = ["Applications","DevOps","Language"];
const DEVOPS_SKILLS = ["Docker","Kubernetes","CI/CD","Terraform","Cloud"];
const STORAGE = "Elite50ProV3";

let data = JSON.parse(localStorage.getItem(STORAGE)) || {};
let activeTimers = {};

// ============== SAVE & INIT ==============
function save() {
    localStorage.setItem(STORAGE, JSON.stringify(data));
}

function getStartDate() {
    if (!data.startDate) {
        data.startDate = new Date().toISOString();
        save();
    }
    return new Date(data.startDate);
}

function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
}

// ============== SCORING ==============
function calculateScore(dayKey) {
    let completed = TASKS.filter(t => data[dayKey][t]).length;
    return Math.round((completed / 3) * 100);
}

function calculateStreak() {
    let streak = 0;
    for (let i = 0; i < TOTAL_DAYS; i++) {
        let key = "day" + i;
        if (data[key] && calculateScore(key) === 100) streak++;
        else break;
    }
    return streak;
}

function calculateAverageScore() {
    let total = 0, count = 0;
    for (let i = 0; i < TOTAL_DAYS; i++) {
        let key = "day" + i;
        if (data[key]) {
            total += calculateScore(key);
            count++;
        }
    }
    return count ? Math.round(total / count) : 0;
}

// ============== TIMER SYSTEM ==============
function startTimer(dayKey, task) {
    if (activeTimers[dayKey + task]) return;
    data[dayKey].timers[task].running = true;
    activeTimers[dayKey + task] = setInterval(() => {
        let timerObj = data[dayKey].timers[task];
        if (timerObj.seconds > 0) timerObj.seconds--;
        else {
            clearInterval(activeTimers[dayKey + task]);
            delete activeTimers[dayKey + task];
            timerObj.running = false;
            timerObj.completed = true;
        }
        save();
        render();
    }, 1000);
}

function pauseTimer(dayKey, task) {
    clearInterval(activeTimers[dayKey + task]);
    delete activeTimers[dayKey + task];
    data[dayKey].timers[task].running = false;
    save();
}

function resetTimer(dayKey, task) {
    clearInterval(activeTimers[dayKey + task]);
    delete activeTimers[dayKey + task];
    data[dayKey].timers[task] = { seconds: 7200, running: false, completed: false };
    data[dayKey][task] = false;
    save();
    render();
}

// ============== EXPORT ==============
function exportCSV() {
    let csv = "Day,Date,Applications,DevOps,Language,Score\n";
    const start = getStartDate();
    for (let i = 0; i < TOTAL_DAYS; i++) {
        let key = "day" + i;
        if (!data[key]) continue;
        let date = new Date(start);
        date.setDate(start.getDate() + i);
        csv += `${i + 1},${date.toDateString()},${data[key].Applications || false},${data[key].DevOps || false},${data[key].Language || false},${calculateScore(key)}\n`;
    }
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "50-day-report.csv";
    a.click();
}

// ============== WEEKLY CHART ==============
function drawWeeklyChart() {
    const canvas = document.getElementById("weeklyChart");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let w = 0; w < Math.ceil(TOTAL_DAYS / 7); w++) {
        let total = 0, count = 0;
        for (let d = 0; d < 7; d++) {
            let index = w * 7 + d;
            if (index >= TOTAL_DAYS) break;
            let key = "day" + index;
            if (data[key]) { total += calculateScore(key); count++; }
        }
        let avg = count ? total / count : 0;
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(w * 30, 150 - avg, 20, avg);
    }
}

// ============== AI PRODUCTIVITY INSIGHTS ==============
function generateInsights() {
    const avg = calculateAverageScore();
    const streak = calculateStreak();
    let message = "";
    if (avg >= 85) message = "Elite consistency! 🔥 You are highly disciplined.";
    else if (avg >= 60) message = "Solid performance. Focus on completing all tasks daily.";
    else message = "Execution unstable. Prioritize completing all 3 tasks daily.";
    if (streak >= 7) message += " 🔥 Strong streak momentum!";
    document.getElementById("insights").innerText = message;
}

// ============== DEVOPS SKILL TRACKER ==============
function renderDevOpsTracker() {
    const container = document.getElementById("devopsSkills");
    container.innerHTML = "";
    if (!data.skills) data.skills = {};
    DEVOPS_SKILLS.forEach(skill => {
        if (!data.skills[skill]) data.skills[skill] = 0;
        const wrapper = document.createElement("div");
        const label = document.createElement("div");
        label.innerText = skill + " Level: " + data.skills[skill] + "%";
        const input = document.createElement("input");
        input.type = "range";
        input.min = 0;
        input.max = 100;
        input.value = data.skills[skill];
        input.oninput = () => {
            data.skills[skill] = input.value;
            save();
            renderDevOpsTracker();
        };
        wrapper.append(label, input);
        container.appendChild(wrapper);
    });
}

// ============== RENDER ==============
function render() {
    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";
    const start = getStartDate();
    const todayIndex = Math.floor((new Date() - start) / (1000 * 60 * 60 * 24));

    for (let i = 0; i < TOTAL_DAYS; i++) {
        let key = "day" + i;
        if (!data[key]) data[key] = { timers: {} };

        const date = new Date(start);
        date.setDate(start.getDate() + i);

        const div = document.createElement("div");
        div.className = "day";

        if (calculateScore(key) === 100) div.classList.add("complete");
        if (i === todayIndex) div.classList.add("today");
        if (i > todayIndex) div.classList.add("locked"); // lock future days

        div.innerHTML = `<strong>Day ${i + 1}</strong><br>
                         ${date.toDateString()}<br>
                         Score: ${calculateScore(key)}%<br><br>`;

        TASKS.forEach(task => {
            if (!data[key].timers[task]) data[key].timers[task] = { seconds: 7200, running: false, completed: false };
            let timerObj = data[key].timers[task];

            const timer = document.createElement("div");
            timer.className = "timer";
            timer.innerText = formatTime(timerObj.seconds);

            const startBtn = document.createElement("button");
            startBtn.className = "start";
            startBtn.innerText = "Start";
            startBtn.onclick = () => startTimer(key, task);

            const pauseBtn = document.createElement("button");
            pauseBtn.className = "pause";
            pauseBtn.innerText = "Pause";
            pauseBtn.onclick = () => pauseTimer(key, task);

            const resetBtn = document.createElement("button");
            resetBtn.className = "reset";
            resetBtn.innerText = "Reset";
            resetBtn.onclick = () => resetTimer(key, task);

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = data[key][task] || false;
            checkbox.disabled = !timerObj.completed;

            checkbox.onchange = () => {
                data[key][task] = checkbox.checked;
                save();
                render();
            };

            div.append(task, " (2h)", document.createElement("br"));
            div.append(timer, document.createElement("br"));
            div.append(startBtn, pauseBtn, resetBtn, document.createElement("br"));
            div.append("Completed: ", checkbox, document.createElement("hr"));
        });

        calendar.appendChild(div);
    }

    document.getElementById("streak").innerText = calculateStreak();
    document.getElementById("avgScore").innerText = calculateAverageScore() + "%";
    drawWeeklyChart();
    renderDevOpsTracker();
    generateInsights();
    save();
}

// ============== INITIAL RENDER ==============
render();

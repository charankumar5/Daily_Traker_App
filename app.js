const TOTAL_DAYS = 50;
const TASKS = ["Applications","DevOps","Language"];
const STORAGE = "Elite50Pro";

let data = JSON.parse(localStorage.getItem(STORAGE)) || {};
let timers = {};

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

function formatTime(s) {
  const h = Math.floor(s/3600);
  const m = Math.floor((s%3600)/60);
  const sec = s%60;
  return `${h}h ${m}m ${sec}s`;
}

function calculateScore(dayKey) {
  let completed = TASKS.filter(t => data[dayKey][t]).length;
  return Math.round((completed/3)*100);
}

function calculateAverageScore() {
  let total = 0;
  let days = 0;

  for (let i=0;i<TOTAL_DAYS;i++){
    let key="day"+i;
    if(data[key]){
      total += calculateScore(key);
      days++;
    }
  }
  return days? Math.round(total/days):0;
}

function calculateStreak(){
  let streak=0;
  for(let i=0;i<TOTAL_DAYS;i++){
    let key="day"+i;
    if(data[key] && calculateScore(key)===100) streak++;
    else break;
  }
  return streak;
}

function startTimer(dayKey,task){
  timers[dayKey+task]=setInterval(()=>{
    if(data[dayKey].timers[task]>0){
      data[dayKey].timers[task]--;
      if(data[dayKey].timers[task]===0){
        data[dayKey][task]=true; // AUTO-UNLOCK
      }
      save();
      render();
    }
  },1000);
}

function exportCSV(){
  let csv="Day,Date,Applications,DevOps,Language,Score\n";
  const start=getStartDate();

  for(let i=0;i<TOTAL_DAYS;i++){
    let key="day"+i;
    if(!data[key]) continue;
    let date=new Date(start);
    date.setDate(start.getDate()+i);
    csv+=`${i+1},${date.toDateString()},${data[key].Applications||false},${data[key].DevOps||false},${data[key].Language||false},${calculateScore(key)}\n`;
  }

  const blob=new Blob([csv],{type:"text/csv"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="50-day-report.csv";
  a.click();
}

function drawWeeklyChart(){
  const canvas=document.getElementById("weeklyChart");
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);

  for(let w=0;w<Math.ceil(TOTAL_DAYS/7);w++){
    let total=0,count=0;
    for(let d=0;d<7;d++){
      let index=w*7+d;
      if(index>=TOTAL_DAYS) break;
      let key="day"+index;
      if(data[key]){
        total+=calculateScore(key);
        count++;
      }
    }
    let avg=count? total/count:0;
    ctx.fillStyle="#22c55e";
    ctx.fillRect(w*30,150-avg,20,avg);
  }
}

function render(){
  const calendar=document.getElementById("calendar");
  calendar.innerHTML="";
  const start=getStartDate();

  for(let i=0;i<TOTAL_DAYS;i++){
    let key="day"+i;
    if(!data[key]) data[key]={timers:{}};

    const date=new Date(start);
    date.setDate(start.getDate()+i);

    const div=document.createElement("div");
    div.className="day";

    if(calculateScore(key)===100)
      div.classList.add("complete");

    div.innerHTML=`<strong>Day ${i+1}</strong><br>${date.toDateString()}<br>Score: ${calculateScore(key)}%<br><br>`;

    TASKS.forEach(task=>{
      if(!data[key].timers[task])
        data[key].timers[task]=7200;

      const timer=document.createElement("div");
      timer.className="timer";
      timer.innerText=formatTime(data[key].timers[task]);

      const btn=document.createElement("button");
      btn.innerText="Start 2h";
      btn.onclick=()=>startTimer(key,task);

      div.append(task," (2h)",document.createElement("br"));
      div.append(timer,btn,document.createElement("hr"));
    });

    calendar.appendChild(div);
  }

  document.getElementById("streak").innerText=calculateStreak();
  document.getElementById("avgScore").innerText=calculateAverageScore()+"%";
  drawWeeklyChart();
  save();
}

render();

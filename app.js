const court = document.getElementById("court")
const canvas = document.getElementById("shots")
const ctx = canvas.getContext("2d")

let currentEvent="made"
let currentPoints=2
let currentPlayer=0

let players=[
"Player1","Player2","Player3","Player4",
"Player5","Player6","Player7","Player8",
"Player9","Player10","Player11","Player12"
]

function createPlayers(){

const container=document.getElementById("players")

container.innerHTML=""

players.forEach((name,i)=>{

const div=document.createElement("div")

div.className="player"

if(i===currentPlayer){
div.classList.add("active")
}

div.innerText=name

div.onclick=function(){

currentPlayer=i

updatePlayers()

}

div.ondblclick=function(){

let newName=prompt("Edit player name",name)

if(newName){
players[i]=newName
createPlayers()
}

}

container.appendChild(div)

})

}

function updatePlayers(){

document.querySelectorAll(".player").forEach((p,i)=>{

p.classList.remove("active")

if(i===currentPlayer){
p.classList.add("active")
}

})

}

function setEvent(e){
currentEvent=e
}

function setPoints(p){
currentPoints=p
}

court.onload=function(){

canvas.width=court.clientWidth
canvas.height=court.clientHeight

createPlayers()

loadEvents()

updateStats()

}

court.addEventListener("click",function(e){

const rect=court.getBoundingClientRect()

const x=e.clientX-rect.left
const y=e.clientY-rect.top

drawEvent(x,y,currentEvent,currentPoints)

saveEvent(x,y,currentEvent,currentPoints)

})

function drawEvent(x,y,event,points){

if(event==="made"){
ctx.fillStyle=points===3?"lime":"green"
}

if(event==="miss"){
ctx.fillStyle=points===3?"pink":"red"
}

if(event==="turnover"){
ctx.fillStyle="orange"
}

if(event==="misspass"){
ctx.fillStyle="purple"
}

if(event==="foul"){
ctx.fillStyle="blue"
}

ctx.beginPath()
ctx.arc(x,y,8,0,Math.PI*2)
ctx.fill()

}

function saveEvent(x,y,event,points){

let events=JSON.parse(localStorage.getItem("events"))||[]

events.push({
player:players[currentPlayer],
x:x,
y:y,
event:event,
points:points,
time:Date.now()
})

localStorage.setItem("events",JSON.stringify(events))

updateStats()

}

function loadEvents(){

let events=JSON.parse(localStorage.getItem("events"))||[]

events.forEach(ev=>{
drawEvent(ev.x,ev.y,ev.event,ev.points)
})

}

function undoEvent(){

let events=JSON.parse(localStorage.getItem("events"))||[]

events.pop()

localStorage.setItem("events",JSON.stringify(events))

redrawCourt()

updateStats()

}

function redrawCourt(){

ctx.clearRect(0,0,canvas.width,canvas.height)

loadEvents()

}

function updateStats(){

let events=JSON.parse(localStorage.getItem("events"))||[]

let stats={}

players.forEach(p=>{
stats[p]={
pts:0,
twoMade:0,
twoAtt:0,
threeMade:0,
threeAtt:0,
to:0,
mp:0,
foul:0
}
})

events.forEach(ev=>{

let s=stats[ev.player]

if(!s) return

if(ev.event==="made"){

s.pts+=ev.points

if(ev.points===3){
s.threeMade++
s.threeAtt++
}

if(ev.points===2){
s.twoMade++
s.twoAtt++
}

}

if(ev.event==="miss"){

if(ev.points===3){
s.threeAtt++
}

if(ev.points===2){
s.twoAtt++
}

}

if(ev.event==="turnover"){
s.to++
}

if(ev.event==="misspass"){
s.mp++
}

if(ev.event==="foul"){
s.foul++
}

})

const tbody=document.querySelector("#stats tbody")

if(!tbody) return

tbody.innerHTML=""

for(let p in stats){

let s=stats[p]

let row=`
<tr>
<td>${p}</td>
<td>${s.pts}</td>
<td>${s.twoMade}/${s.twoAtt}</td>
<td>${s.threeMade}/${s.threeAtt}</td>
<td>${s.to}</td>
<td>${s.mp}</td>
<td>${s.foul}</td>
</tr>
`

tbody.innerHTML+=row

}

}
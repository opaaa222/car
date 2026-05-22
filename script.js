// --- მანქანის ლოგიკა ---
let isEngineOn = false;
let currentGear = 'P'; // P, R, N, D
let mph = 0;
let keys = { w: false, s: false, a: false, d: false };
let steeringAngle = 0;
let roadPos = 0;

const engineBtn = document.getElementById('engine-btn');
const road = document.getElementById('road');
const steeringWheel = document.getElementById('steering');

// ძრავის ჩართვა/გამორთვა
engineBtn.addEventListener('click', () => {
  isEngineOn = !isEngineOn;
  engineBtn.className = isEngineOn ? 'engine-on' : 'engine-off';
  if(!isEngineOn) mph = 0; // ძრავის ჩაქრობისას ვჩერდებით
});

// კლავიატურის კონტროლი
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (keys.hasOwnProperty(key)) keys[key] = true;
  
  // სიჩქარეების გადართვა (მხოლოდ გაჩერებულზე)
  if (mph < 0.05 && isEngineOn) {
    if(key === 'p') setGear('P');
    if(key === 'r') setGear('R');
    if(key === 'n') setGear('N');
    if(key === 'd') setGear('D');
  }
});

window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (keys.hasOwnProperty(key)) keys[key] = false;
});

function setGear(gear) {
  currentGear = gear;
  document.querySelectorAll('.gear').forEach(el => el.classList.remove('active'));
  document.getElementById(`gear-${gear.toLowerCase()}`).classList.add('active');
}

// --- სპიდომეტრის და ვიზუალების ხატვა ---
var n = 4, dur = 3, props = {hue:185},
    c = document.getElementById('c'), ctx = c.getContext('2d'), size, cw, ch,
    img = new Image(), ring = new Image(), particles = [];

var Particle = function(index){
  this.index = index; this.x = this.y = this.progress = this.opacity = this.scale = 1;
  this.draw = function(){
    ctx.translate( cw/2, ch/2 ); ctx.rotate(this.rot); ctx.globalAlpha = this.opacity;
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(img, -size*this.scale/2, -size*this.scale/2, size*this.scale, size*this.scale);
    ctx.rotate(-this.rot); ctx.translate( -cw/2, -ch/2 );
  }
  this.tl = gsap.timeline({repeat:-1, repeatRefresh:true})
      .fromTo(this, {rot:()=>Math.random()*-0.8, scale:()=>3+Math.random()},
                    {duration:dur, scale:()=>0.5+Math.random(), rot:()=>(this.index%2==0)?1:-0.8, ease:'none'}, 0)
      .fromTo(this, {opacity:0}, {duration:dur/2, opacity:1, yoyo:true, repeat:1, ease:'power1.inOut'}, 0)
      .progress(this.index/n);
}

ring.src = 'https://assets.codepen.io/721952/speedometerAlpha3.png';
img.src = 'https://assets.codepen.io/721952/grayscaleFlame.jpg';

img.onload = function(){
  updateSize();
  for (var i=0; i<n; i++) particles.push(new Particle(i));
  gsap.ticker.add(redraw);
}
window.onresize = updateSize;
function updateSize(){
  cw = c.width = 350; ch = c.height = 350; size = 350/1.5;
}

function redraw(){ 
  ctx.clearRect(0,0,cw,ch);
  for (var i=0; i<n; i++) particles[i].draw();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = "hsl("+props.hue+", 100%, 50%)";
  ctx.fillRect(cw/2-size/2, ch/2-size/2, size, size); 
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(ring, cw/2-size/2, ch/2-size/2, size, size);
  
  // მანქანის ფიზიკა
  if (isEngineOn && currentGear === 'D' && keys.w && mph < 1) {
    mph += 0.002; // გაზი
    if (mph>0.88 && Math.random()>0.5) mph -= 0.0025;
  } else if (isEngineOn && currentGear === 'R' && keys.w && mph < 0.3) {
    mph += 0.001; // უკანა სვლა
  } else if (keys.s && mph > 0) {
    mph -= 0.01; // მუხრუჭი
  } else if (mph > 0) {
    mph -= 0.003; // თავისით შენელება
  }
  if(mph < 0) mph = 0;

  // საჭის ტრიალი
  if (keys.a) steeringAngle -= 2;
  else if (keys.d) steeringAngle += 2;
  else {
    // საჭის ავტომატური გასწორება
    if (steeringAngle > 0) steeringAngle -= 2;
    if (steeringAngle < 0) steeringAngle += 2;
  }
  
  // შეზღუდვები საჭეზე
  if(steeringAngle > 90) steeringAngle = 90;
  if(steeringAngle < -90) steeringAngle = -90;

  // ვიზუალური ეფექტები
  steeringWheel.style.transform = `rotate(${steeringAngle}deg)`;
  
  // გზის მოძრაობის ანიმაცია სიჩქარის მიხედვით
  if(mph > 0) {
    let speedMult = currentGear === 'R' ? -1 : 1;
    roadPos += (mph * 50) * speedMult;
    
    // გზის მოხვევა საჭის მიხედვით
    let roadTurn = steeringAngle * -0.5; 
    road.style.backgroundPosition = `0px ${roadPos}px`;
    road.style.transform = `rotateX(75deg) translateX(${roadTurn}px)`;
  }

  // სპიდომეტრის განახლება
  let displaySpeed = currentGear === 'R' ? mph * 60 : mph * 221;
  gsap.to('.txt', { duration:0.1, innerHTML:displaySpeed, snap:{innerHTML:1} });
  gsap.to('.ring3', { drawSVG:'0 '+mph*75+'%' });
  gsap.to('.ring1', { drawSVG:mph*75+'% 100%' });  
  gsap.to('.needle', { rotation:40+mph*290 });
  gsap.set(props, { hue:()=>(mph<0.9)?185:10 });
}

// საწყისი სეთინგები
gsap.set('.needle',  { transformOrigin:'100px 100px', rotation:40 });
gsap.set('.ring1',   { transformOrigin:'50% 50%', rotation:130 });
gsap.set('.ring3',   { transformOrigin:'50% 50%', rotation:130, drawSVG:0 });
gsap.set('.redzone', { transformOrigin:'50% 50%', drawSVG:'2.8% 11.2%' });
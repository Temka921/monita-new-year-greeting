const gift = document.querySelector('#gift');
const giftScene = document.querySelector('#giftScene');
const musicScene = document.querySelector('#musicScene');
const finalScene = document.querySelector('#finalScene');
const openGift = document.querySelector('#openGift');
const crank = document.querySelector('#crank');
const musicBox = document.querySelector('#musicBox');
const video = document.querySelector('#greetingVideo');
const videoFrame = document.querySelector('#videoFrame');
const videoPlay = document.querySelector('#videoPlay');
const ambience = document.querySelector('#ambience');
const finalSong = document.querySelector('#finalSong');
const status = document.querySelector('#turnStatus');
let started = false, opening = false, crankAngle = 0, lastAngle = null;
video.muted = true;

function openScene() {
  if (opening) return;
  opening = true; gift.classList.add('open');
  setTimeout(() => { giftScene.hidden = true; musicScene.hidden = false; status.textContent = 'Turn the handle to play your surprise'; }, 1120);
}
function startExperience() {
  if (started) return;
  started = true; musicBox.classList.add('playing'); videoFrame.classList.add('playing');
  ambience.volume = .62; ambience.play().catch(() => {});
  video.play().catch(() => { videoFrame.classList.remove('playing'); });
  status.textContent = 'Your music box is playing';
}
function turn(amount = 45) {
  crankAngle += amount; crank.style.transform = `rotate(${crankAngle}deg)`;
  startExperience();
}
function angleFromEvent(event) {
  const rect = crank.getBoundingClientRect();
  return Math.atan2(event.clientY - (rect.top + rect.height/2), event.clientX - (rect.left + rect.width/2)) * 180 / Math.PI;
}
function fadeOut(audio, done) {
  const tick = setInterval(() => { audio.volume = Math.max(0, audio.volume - .045); if (audio.volume <= 0) { clearInterval(tick); audio.pause(); done(); } }, 80);
}
function showFinale() {
  if (finalScene.hidden === false) return;
  video.pause();
  fadeOut(ambience, () => { musicScene.hidden = true; finalScene.hidden = false; finalSong.volume = .82; finalSong.play().catch(() => {}); });
}
gift.addEventListener('click', openScene); openGift.addEventListener('click', openScene);
crank.addEventListener('click', () => turn(75));
crank.addEventListener('pointerdown', (event) => { lastAngle = angleFromEvent(event); crank.setPointerCapture(event.pointerId); });
crank.addEventListener('pointermove', (event) => { if (lastAngle === null) return; const next = angleFromEvent(event); let delta = next - lastAngle; if (delta > 180) delta -= 360; if (delta < -180) delta += 360; if (Math.abs(delta) > 2) { turn(delta); lastAngle = next; } });
crank.addEventListener('pointerup', () => { lastAngle = null; });
videoPlay.addEventListener('click', startExperience); video.addEventListener('ended', showFinale);
document.querySelector('#restart').addEventListener('click', () => { finalSong.pause(); finalSong.currentTime = 0; finalScene.hidden = true; giftScene.hidden = false; gift.classList.remove('open'); opening = false; started = false; ambience.currentTime = 0; ambience.volume = .62; video.currentTime = 0; crankAngle = 0; crank.style.transform = ''; });

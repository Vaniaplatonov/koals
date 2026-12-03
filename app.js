const greetings = [
  'С днём рождения, Костя! Пусть каждый день будет в твою пользу!',
  'Здоровья, драйва и побольше поводов для радости!',
  'Пусть мечты залетают точно в девятку!',
  'Костя, новый год жизни — новый сезон больших побед!',
  'Пусть рядом всегда будет команда, на которую можно положиться!',
  'Ярких впечатлений, лёгких решений и красивых голов!',
  'Пусть удача играет за тебя весь год!',
  'Побольше путешествий, смеха и незабываемых моментов!',
  'Желаю энергии на все планы и времени на всё любимое!',
  'Пусть жизнь радует без добавленного времени!',
  'Новых высот, верных друзей и отличного настроения!',
  'Счастья, любви и чемпионского настроя, Костя!'
];

const aimButtons = [...document.querySelectorAll('.aim-btn')];
const shootButton = document.querySelector('#shootBtn');
const scoreDisplay = document.querySelector('#score');
const ball = document.querySelector('#ball');
const keeper = document.querySelector('#keeper');
const message = document.querySelector('#message');
const messageLabel = document.querySelector('#messageLabel');
const celebration = document.querySelector('.celebration');
const aimLabel = document.querySelector('#aimLabel');
const goalFlash = document.querySelector('#goalFlash');
const missFlash = document.querySelector('#missFlash');
const koalaRunner = document.querySelector('#koalaRunner');
let aim = 'center';
let score = 0;
let shooting = false;
let lastGreeting = -1;
let koalaRunning = false;

const aimNames = {left: 'ЛЕВЫЙ УГОЛ', center: 'ПО ЦЕНТРУ', right: 'ПРАВЫЙ УГОЛ'};

function selectAim(nextAim) {
  if (shooting) return;
  aim = nextAim;
  aimButtons.forEach(button => {
    const selected = button.dataset.aim === aim;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  ball.style.left = aim === 'left' ? '42%' : aim === 'right' ? '58%' : '50%';
  aimLabel.textContent = `${aimNames[aim]} — БЕЙ!`;
}

function randomGoal() {
  const directions = ['left', 'center', 'right'];
  // The keeper guesses, so a well chosen corner has a clear advantage.
  const keeperAim = Math.random() < 0.46 ? aim : directions[Math.floor(Math.random() * directions.length)];
  return keeperAim !== aim;
}

function showFlash(element) {
  element.classList.remove('show-flash');
  void element.offsetWidth;
  element.classList.add('show-flash');
}

function nextGreeting() {
  let index = Math.floor(Math.random() * greetings.length);
  if (greetings.length > 1 && index === lastGreeting) index = (index + 1) % greetings.length;
  lastGreeting = index;
  return greetings[index];
}

function maybeSendKoala() {
  if (koalaRunning || Math.random() > 0.22) return;
  koalaRunning = true;
  koalaRunner.classList.add('koala-on-pitch');
  koalaRunner.addEventListener('animationend', () => {
    koalaRunner.classList.remove('koala-on-pitch');
    koalaRunning = false;
  }, {once: true});
}

function shoot() {
  if (shooting) return;
  shooting = true;
  shootButton.disabled = true;
  aimButtons.forEach(button => button.disabled = true);
  const scored = randomGoal();
  const keeperPosition = {left: '31%', center: '50%', right: '69%'}[aim];
  keeper.style.left = keeperPosition;
  keeper.classList.add('keeper-diving');
  ball.style.left = {left: '35%', center: '50%', right: '65%'}[aim];
  ball.style.bottom = '170px';
  ball.style.transform = 'translateX(-50%) scale(.65) rotate(360deg)';

  window.setTimeout(() => {
    if (scored) {
      score += 1;
      scoreDisplay.textContent = String(score).padStart(2, '0');
      message.textContent = nextGreeting();
      messageLabel.textContent = `ГОЛ №${score} · ПОЗДРАВЛЕНИЕ ДЛЯ КОСТИ`;
      celebration.classList.add('goal-scored');
      showFlash(goalFlash);
      aimLabel.textContent = 'ТРИБУНЫ ЛИКУЮТ! ЕЩЁ ОДИН?';
    } else {
      message.textContent = 'Вратарь угадал угол. Ничего — следующий точно залетит!';
      messageLabel.textContent = 'КРАСИВЫЙ СЕЙВ · ПОПРОБУЙ ЕЩЁ';
      celebration.classList.remove('goal-scored');
      showFlash(missFlash);
      aimLabel.textContent = 'ВРАТАРЬ ПОЙМАЛ! МЕНЯЙ УГОЛ';
    }
    if (!koalaRunning) window.setTimeout(maybeSendKoala, 350);
    window.setTimeout(() => {
      ball.style.transition = 'none';
      ball.style.left = aim === 'left' ? '42%' : aim === 'right' ? '58%' : '50%';
      ball.style.bottom = '59px';
      ball.style.transform = 'translateX(-50%)';
      keeper.classList.remove('keeper-diving');
      keeper.style.left = '50%';
      void ball.offsetWidth;
      ball.style.transition = '';
      shooting = false;
      shootButton.disabled = false;
      aimButtons.forEach(button => button.disabled = false);
    }, 650);
  }, 440);
}

aimButtons.forEach(button => {
  button.setAttribute('aria-pressed', String(button.dataset.aim === aim));
  button.addEventListener('click', () => selectAim(button.dataset.aim));
});
shootButton.addEventListener('click', shoot);
document.addEventListener('keydown', event => {
  if (event.repeat) return;
  if (event.key === 'ArrowLeft') {event.preventDefault(); selectAim('left');}
  if (event.key === 'ArrowUp') {event.preventDefault(); selectAim('center');}
  if (event.key === 'ArrowRight') {event.preventDefault(); selectAim('right');}
  if (event.code === 'Space' && !['INPUT','TEXTAREA','BUTTON'].includes(document.activeElement.tagName)) {event.preventDefault(); shoot();}
});


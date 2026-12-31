const scenes = [
  ['garden', 'Lotus pond', 'An orange koi, a matching ring and a gold hint surrounding the first lotus.'],
  ['bamboo', 'Bamboo grove', 'Pink clockwise and blue counterclockwise lotuses around three koi in the bamboo grove.'],
  ['cherry', 'Cherry blossoms', 'Cherry branches frame a pond with four koi and mossy rocks.'],
  ['maple', 'Autumn maples', 'Maple leaves frame the five by five pond in the autumn forest.'],
  ['moon', 'Moonlit pond', 'Five koi swim under moonlight in a dark blue pond.'],
  ['snow', 'Winter garden', 'Snow falls around the final six by six puzzle.']
];
const screenImage = document.querySelector('#screen');
const viewer = document.querySelector('figure');
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
let current = 1;
function move(delta) {
  current = (current + delta + scenes.length) % scenes.length;
  const [file, name, description] = scenes[current];
  screenImage.src = file + '.jpg?v=silk6';
  screenImage.alt = description;
  document.querySelector('#caption').textContent = name;
  document.querySelector('#number').textContent = '0' + (current + 1) + ' / 06';
}
previous.hidden = next.hidden = false;
previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
let touch;
screenImage.addEventListener('touchstart', e => { touch = e.touches[0]; }, {passive:true});
screenImage.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx > 0 ? -1 : 1);
  touch = null;
});

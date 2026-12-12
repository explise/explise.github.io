const header = document.querySelector('header');
const navigation = document.querySelector('#navigation');
const toggle = document.querySelector('#toggle');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('expanded', open);
  if (!open) {
    for (const item of navigation.querySelectorAll('details')) item.open = false;
  }
}

toggle.addEventListener('click', () => setMenu(!navigation.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
  for (const item of navigation.querySelectorAll('details[open]')) {
    if (!item.contains(event.target)) item.open = false;
  }
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openItem = navigation.querySelector('details[open]');
  if (openItem) {
    openItem.open = false;
    openItem.querySelector('summary').focus();
  } else if (navigation.classList.contains('expanded')) {
    setMenu(false);
    toggle.focus();
  }
});

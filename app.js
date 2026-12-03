const defaultProfile = { name: 'Prateek Yadav', handle: 'prateek', bio: '', photo: '', email: 'prateek@campus.edu', password: 'campus123' };
function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const currentUser = { ...defaultProfile, ...readStored('avaj-profile', {}) };
const tintClasses = ['avatar--pink', 'avatar--blue', 'avatar--green'];
const people = [
  { name: 'Maya Patel', handle: 'maya', avatar: 'M', detail: '2 friends in common', tint: tintClasses[0] },
  { name: 'Jordan Lee', handle: 'jordan', avatar: 'J', detail: '1 friend in common', tint: tintClasses[1] },
  { name: 'Amira Khan', handle: 'amira', avatar: 'A', detail: 'From your campus', tint: tintClasses[2] },
  { name: 'Leo Brooks', handle: 'leo', avatar: 'L', detail: 'From your campus', tint: 'avatar--pink' },
];
const starterPosts = [
  { id: 'p1', name: 'Maya Patel', handle: 'maya', avatar: 'M', tint: tintClasses[0], time: '18 min ago', body: 'Found a tiny used bookstore tucked behind the cafe today. I think it might become my new favorite place.', likes: 4, liked: false, pinned: false, comments: [{ name: 'Jordan', body: 'Tell me where this is!' }] },
  { id: 'p2', name: 'Jordan Lee', handle: 'jordan', avatar: 'J', tint: tintClasses[1], time: '1 hr ago', body: 'Anyone up for a walk by the lake after class? The weather is finally being nice to us.', likes: 8, liked: false, pinned: false, comments: [] },
  { id: 'p3', name: 'Amira Khan', handle: 'amira', avatar: 'A', tint: tintClasses[2], time: 'Yesterday', body: 'Finished the last page of my sketchbook. Starting a new one feels like a little fresh start.', likes: 12, liked: false, pinned: false, comments: [{ name: 'Maya', body: 'Your sketches are lovely.' }] },
];
const postList = document.getElementById('post-list');
const postForm = document.getElementById('post-form');
const postText = document.getElementById('post-text');
const postImageInput = document.getElementById('post-image');
let selectedPostImage = '';
const savedList = document.getElementById('saved-list');
const savedEmpty = document.getElementById('saved-empty');
const toast = document.getElementById('toast');
let toastTimer;

function loadPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem('avaj-posts'));
    return Array.isArray(saved) ? saved : starterPosts;
  } catch {
    return starterPosts;
  }
}

let posts = loadPosts();
const savedPosts = new Set(readStored('avaj-saved-posts', []));
const pinnedPosts = new Set(readStored('avaj-pinned-posts', []));
function savePosts() { localStorage.setItem('avaj-posts', JSON.stringify(posts)); }
function saveBookmarks() { localStorage.setItem('avaj-saved-posts', JSON.stringify([...savedPosts])); }
function savePins() { localStorage.setItem('avaj-pinned-posts', JSON.stringify([...pinnedPosts])); }
function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const paths = {
    like: '<path d="M20.8 8.7c0 5.1-8.8 11.3-8.8 11.3S3.2 13.8 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z"/>',
    comment: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.5-.8L4 20l1.4-4.2a7.5 7.5 0 1 1 14.6-4.3Z"/><path d="M8.5 11.5h7M8.5 14.5h4"/>',
    share: '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M5 12v7h14v-7"/>',
    bookmark: '<path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-4-6 4V4.75Z"/>',
    pin: '<path d="m16 3 5 5-4 1-4 4-1 4-2-2-6 6-1-1 6-6-2-2 4-1 4-4 1-4Z"/>',
    delete: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = paths[name];
  return svg;
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function renderComment(comment) {
  const item = make('p', 'comment');
  const name = make('strong', '', comment.name);
  item.append(name, document.createTextNode(comment.body));
  return item;
}

function renderPost(post) {
  const isPinned = pinnedPosts.has(post.id) || post.pinned;
  const card = make('article', 'post-card' + (isPinned ? ' is-pinned' : ''));
  card.id = post.id;
  const meta = make('div', 'post-meta');
  const avatar = make('span', 'avatar ' + post.tint, post.avatar);
  const author = make('span', 'post-author', post.name);
  const time = make('time', 'post-time', post.time);
  meta.append(avatar, author, time);
  const body = make('p', 'post-body', post.body);
  let lastPostTap = 0;
  card.addEventListener('pointerup', (event) => {
    if (!event.target.closest('.post-body, .post-image')) return;
    const now = Date.now();
    if (now - lastPostTap < 360) {
      lastPostTap = 0;
      like.click();
    } else lastPostTap = now;
  });
  if (post.image) {
    const image = make('img', 'post-image');
    image.src = post.image;
    image.alt = 'Image attached to post';
    card.append(meta, body, image);
  }
  const actions = make('div', 'post-actions');

  const like = make('button', 'post-action' + (post.liked ? ' is-liked' : ''), (post.liked ? '♥' : '♡') + ' ' + post.likes);
  like.classList.add('post-like');
  like.replaceChildren(icon('like'), make('span', 'action-count', String(post.likes)));
  like.type = 'button';
  like.setAttribute('aria-pressed', String(post.liked));
  like.setAttribute('aria-label', post.liked ? 'Unlike post' : 'Like post');
  like.addEventListener('click', () => {
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
    savePosts();
    like.classList.toggle('is-liked', post.liked);
    like.setAttribute('aria-label', post.liked ? 'Unlike post' : 'Like post');
    like.setAttribute('aria-pressed', String(post.liked));
    like.querySelector('.action-count').textContent = String(post.likes);
    if (post.liked) {
      animateAction(like, 'action-heart', 1150);
      showLikeHearts(like);
    }
  });

  const commentButton = make('button', 'post-action post-action--icon post-comment');
  commentButton.append(icon('comment'), make('span', 'action-count', String(post.comments.length)));
  commentButton.type = 'button';
  commentButton.setAttribute('aria-label', `${post.comments.length} ${post.comments.length === 1 ? 'comment' : 'comments'}`);
  commentButton.title = 'Comments';
  commentButton.addEventListener('click', () => {
    const area = card.querySelector('.comment-area');
    area.hidden = !area.hidden;
    animateAction(commentButton, 'action-comment');
  });

  const share = make('button', 'post-action post-action--icon post-share');
  share.append(icon('share'));
  share.type = 'button';
  share.setAttribute('aria-label', 'Share post');
  share.title = 'Share post';
  share.addEventListener('click', async () => {
    animateAction(share, 'action-share');
    const link = window.location.href.split('#')[0] + '#' + post.id;
    try {
      await navigator.clipboard.writeText(link);
      showToast('Post link copied.');
    } catch {
      showToast('Share this post with a friend.');
    }
  });

  const pin = make('button', 'post-action post-action--icon post-pin' + (isPinned ? ' is-pinned' : ''));
  pin.append(icon('pin'));
  pin.type = 'button';
  pin.setAttribute('aria-label', isPinned ? 'Unpin post' : 'Pin post');
  pin.setAttribute('aria-pressed', String(isPinned));
  pin.title = isPinned ? 'Unpin post' : 'Pin post';
  pin.addEventListener('click', () => {
    if (pinnedPosts.has(post.id)) pinnedPosts.delete(post.id);
    else pinnedPosts.add(post.id);
    savePins();
    const active = pinnedPosts.has(post.id);
    pin.classList.toggle('is-pinned', active);
    pin.setAttribute('aria-pressed', String(active));
    pin.setAttribute('aria-label', active ? 'Unpin post' : 'Pin post');
    pin.title = active ? 'Unpin post' : 'Pin post';
    card.classList.toggle('is-pinned', active);
    animateAction(pin, 'action-pin');
    renderSaved();
  });

  const isOwnPost = post.handle === currentUser.handle;
  let remove;
  if (isOwnPost) {
    remove = make('button', 'post-action post-action--icon post-delete');
    remove.append(icon('delete'));
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Delete post');
    remove.title = 'Delete post';
    remove.addEventListener('click', () => {
      if (!window.confirm('Delete this post? This can’t be undone.')) return;
      posts = posts.filter((item) => item.id !== post.id);
      savedPosts.delete(post.id);
      pinnedPosts.delete(post.id);
      savePosts();
      saveBookmarks();
      savePins();
      renderFeed();
      renderSaved();
      showToast('Post deleted.');
    });
  }

  const bookmark = make('button', 'post-action post-action--icon post-bookmark' + (savedPosts.has(post.id) ? ' is-saved' : ''));
  const bookmarkIcon = icon('bookmark');
  bookmark.append(bookmarkIcon);
  bookmark.type = 'button';
  bookmark.setAttribute('aria-label', savedPosts.has(post.id) ? 'Remove bookmark' : 'Save post');
  bookmark.setAttribute('aria-pressed', String(savedPosts.has(post.id)));
  bookmark.title = savedPosts.has(post.id) ? 'Remove bookmark' : 'Save post';
  bookmark.addEventListener('click', () => {
    if (savedPosts.has(post.id)) savedPosts.delete(post.id);
    else savedPosts.add(post.id);
    saveBookmarks();
    const isSaved = savedPosts.has(post.id);
    bookmark.classList.toggle('is-saved', isSaved);
    bookmark.classList.remove('bookmark-pop');
    void bookmark.offsetWidth;
    if (isSaved) bookmark.classList.add('bookmark-pop');
    if (isSaved) showSaveConfetti(bookmark);
    bookmark.setAttribute('aria-label', isSaved ? 'Remove bookmark' : 'Save post');
    bookmark.setAttribute('aria-pressed', String(isSaved));
    bookmark.title = isSaved ? 'Remove bookmark' : 'Save post';
    renderSaved();
    showToast(savedPosts.has(post.id) ? 'Post saved.' : 'Bookmark removed.');
  });
  actions.append(like, commentButton, share, pin);
  if (remove) actions.append(remove);
  actions.append(bookmark);

  const commentArea = make('div', 'comment-area');
  commentArea.hidden = true;
  const comments = make('div', 'comment-list');
  for (const comment of post.comments) comments.append(renderComment(comment));
  const form = make('form', 'comment-form');
  const input = make('input');
  input.type = 'text';
  input.maxLength = 300;
  input.placeholder = 'Write a comment…';
  input.required = true;
  input.setAttribute('aria-label', 'Write a comment');
  const send = make('button', 'button', 'Reply');
  send.type = 'submit';
  form.append(input, send);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const bodyText = input.value.trim();
    if (!bodyText) return;
    post.comments.push({ name: currentUser.name, body: bodyText });
    savePosts();
    renderFeed();
    document.getElementById(post.id).querySelector('.comment-area').hidden = false;
  });
  commentArea.append(comments, form);
  if (!post.image) card.append(meta, body, actions, commentArea);
  else card.append(actions, commentArea);
  return card;
}

function showSaveConfetti(button) {
  const colors = ['#e5a6a6', '#e6ca72', '#9ebbd0', '#a9c2a8', '#c3b4dc'];
  for (let i = 0; i < 7; i += 1) {
    const bit = make('span', 'save-confetti');
    bit.style.setProperty('--confetti-color', colors[i % colors.length]);
    bit.style.setProperty('--confetti-x', `${(Math.random() - .5) * 40}px`);
    bit.style.setProperty('--confetti-y', `${-12 - Math.random() * 20}px`);
    bit.style.setProperty('--confetti-turn', `${Math.random() * 180}deg`);
    button.append(bit);
    window.setTimeout(() => bit.remove(), 620);
  }
}

function showLikeHearts(button) {
  for (let i = 0; i < 5; i += 1) {
    const heart = make('span', 'like-heart-particle', '♥');
    heart.style.setProperty('--heart-x', `${(i - 2) * 9 + (Math.random() - .5) * 8}px`);
    heart.style.setProperty('--heart-y', `${-12 - Math.random() * 15}px`);
    heart.style.setProperty('--heart-delay', `${i * 35}ms`);
    button.append(heart);
    window.setTimeout(() => heart.remove(), 820);
  }
}

function animateAction(button, animationClass, duration = 650) {
  const svg = button.querySelector('svg');
  if (!svg) return;
  svg.classList.remove(animationClass);
  void svg.offsetWidth;
  svg.classList.add(animationClass);
  window.setTimeout(() => svg.classList.remove(animationClass), duration);
}

function renderFeed() {
  const ordered = [...posts].sort((a, b) => Number(pinnedPosts.has(b.id) || b.pinned) - Number(pinnedPosts.has(a.id) || a.pinned));
  postList.replaceChildren(...ordered.map(renderPost));
  renderSaved();
}

function renderSaved() {
  if (!savedList) return;
  const items = posts.filter((post) => savedPosts.has(post.id));
  savedList.replaceChildren(...items.map(renderPost));
  savedEmpty.hidden = items.length > 0;
}

postForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const body = postText.value.trim();
  if (!body) return;
  posts.unshift({ id: 'p' + Date.now(), name: currentUser.name, handle: currentUser.handle, avatar: currentUser.name.slice(0, 1).toUpperCase(), tint: '', time: 'Just now', body, image: selectedPostImage, likes: 0, liked: false, pinned: false, comments: [] });
  savePosts();
  renderFeed();
  postForm.reset();
  selectedPostImage = '';
  const imagePreview = document.getElementById('post-image-preview');
  imagePreview.replaceChildren();
  imagePreview.hidden = true;
  document.getElementById('char-count').textContent = '0 / 500';
  showToast('Your post is up.');
});

postImageInput?.addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('Choose an image file.'); return; }
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    selectedPostImage = reader.result;
    const preview = document.getElementById('post-image-preview');
    const image = make('img', '', undefined);
    image.src = selectedPostImage;
    image.alt = 'Selected image preview';
    preview.replaceChildren(image);
    preview.hidden = false;
  });
  reader.readAsDataURL(file);
});
postText?.addEventListener('input', () => { document.getElementById('char-count').textContent = `${postText.value.length} / 500`; });

function renderSuggestions() {
  const suggestions = document.getElementById('suggestions');
  const grid = document.getElementById('friends-grid');
  suggestions.replaceChildren();
  grid.replaceChildren();
  for (const person of people) {
    const suggestion = make('div', 'suggestion');
    suggestion.append(make('span', 'avatar ' + person.tint, person.avatar));
    const info = make('div', 'suggestion-info');
    info.append(make('strong', '', person.name), make('span', '', person.detail));
    const button = make('button', 'friend-button', 'Add friend');
    button.type = 'button';
    button.addEventListener('click', () => {
      const sent = button.classList.toggle('is-sent');
      button.textContent = sent ? 'Request sent' : 'Add friend';
      showToast(sent ? 'Friend request sent.' : 'Request cancelled.');
    });
    suggestion.append(info, button);
    suggestions.append(suggestion);

    const card = make('article', 'friend-card');
    card.append(make('span', 'avatar ' + person.tint, person.avatar), make('strong', '', person.name), make('p', '', person.detail));
    const friendButton = button.cloneNode(true);
    friendButton.addEventListener('click', () => {
      const sent = friendButton.classList.toggle('is-sent');
      friendButton.textContent = sent ? 'Request sent' : 'Add friend';
      showToast(sent ? 'Friend request sent.' : 'Request cancelled.');
    });
    card.append(friendButton);
    grid.append(card);
  }
}

const viewLabels = { feed: 'Feed', friends: 'Friends', saved: 'Saved', notifications: 'Notifications', rules: 'Rules', account: 'Profile' };
function switchView(name) {
  document.querySelectorAll('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== name; });
  document.querySelectorAll('[data-view]').forEach((button) => {
    const active = button.dataset.view === name;
    button.classList.toggle('is-active', active);
    button.classList.toggle('is-selected', active);
    if (button.matches('.nav-option, .mobile-feed-link')) {
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  });
  const currentLabel = document.querySelector('.nav-current-label');
  if (currentLabel) currentLabel.textContent = viewLabels[name] || name;
  const menu = document.querySelector('.nav-dropdown');
  if (menu) menu.hidden = true;
  document.querySelector('.nav-menu-toggle')?.setAttribute('aria-expanded', 'false');
  if (name === 'saved') renderSaved();
  if (name === 'profile' || name === 'settings') syncProfileForm();
}

document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
const navToggle = document.querySelector('.nav-menu-toggle');
navToggle?.addEventListener('click', () => {
  const menu = document.querySelector('.nav-dropdown');
  menu.hidden = !menu.hidden;
  navToggle.setAttribute('aria-expanded', String(!menu.hidden));
});
document.addEventListener('click', (event) => {
  if (!document.querySelector('.nav-dropdown')) return;
  if (event.target.closest('.nav-menu')) return;
  document.querySelector('.nav-dropdown').hidden = true;
  navToggle.setAttribute('aria-expanded', 'false');
});
document.querySelector('.profile-summary')?.addEventListener('click', () => switchView('profile'));
document.querySelector('.profile-summary')?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); switchView('profile'); }
});
document.querySelector('[data-open-friends]')?.addEventListener('click', () => switchView('friends'));
document.querySelector('.theme-button')?.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  localStorage.setItem('avaj-theme', dark ? 'dark' : 'light');
});

const savedTheme = localStorage.getItem('avaj-theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;

function applyProfile() {
  document.querySelectorAll('.profile-name').forEach((node) => { node.textContent = currentUser.name; });
  document.querySelectorAll('.profile-handle').forEach((node) => { node.textContent = '@' + currentUser.handle; });
  document.querySelectorAll('.profile-avatar').forEach((node) => {
    node.textContent = currentUser.photo ? '' : currentUser.name.slice(0, 1).toUpperCase();
    node.style.backgroundImage = currentUser.photo ? `url("${currentUser.photo}")` : '';
  });
if (document.querySelector('.preview-name')) document.querySelector('.preview-name').textContent = currentUser.name;
if (document.querySelector('.preview-handle')) document.querySelector('.preview-handle').textContent = '@' + currentUser.handle;
if (document.querySelector('.preview-bio')) document.querySelector('.preview-bio').textContent = currentUser.bio || 'A little about you will show up here.';
}
function syncProfileForm() {
  document.getElementById('profile-name-input').value = currentUser.name;
  document.getElementById('profile-handle-input').value = currentUser.handle;
  document.getElementById('profile-bio-input').value = currentUser.bio;
}
document.getElementById('profile-form')?.addEventListener('input', (event) => {
  if (event.target.id === 'profile-name-input') document.querySelector('.preview-name').textContent = event.target.value || 'Your name';
  if (event.target.id === 'profile-handle-input') document.querySelector('.preview-handle').textContent = '@' + (event.target.value || 'username');
  if (event.target.id === 'profile-bio-input') document.querySelector('.preview-bio').textContent = event.target.value || 'A little about you will show up here.';
});
document.getElementById('profile-photo')?.addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    currentUser.photo = reader.result;
    applyProfile();
  });
  reader.readAsDataURL(file);
});
document.getElementById('profile-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  currentUser.name = document.getElementById('profile-name-input').value.trim() || defaultProfile.name;
  currentUser.handle = document.getElementById('profile-handle-input').value.trim().replace(/^@/, '') || defaultProfile.handle;
  currentUser.bio = document.getElementById('profile-bio-input').value.trim();
  localStorage.setItem('avaj-profile', JSON.stringify(currentUser));
  applyProfile();
  showToast('Profile saved.');
});
function logOut() {
  document.getElementById('app-shell').hidden = true;
  document.getElementById('auth-screen').hidden = false;
  switchView('login');
}
document.getElementById('logout-button')?.addEventListener('click', logOut);
document.getElementById('settings-logout')?.addEventListener('click', logOut);
document.getElementById('login-toggle-password')?.addEventListener('click', (event) => {
  const password = document.getElementById('login-password');
  const shown = password.type === 'password';
  password.type = shown ? 'text' : 'password';
  event.currentTarget.textContent = shown ? 'Hide' : 'Show';
  event.currentTarget.setAttribute('aria-pressed', String(shown));
});
document.getElementById('login-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;
  switchView('feed');
  showToast('Welcome back.');
});
document.querySelectorAll('[data-auth-mode]').forEach((button) => button.addEventListener('click', () => {
  const signup = button.dataset.authMode === 'signup';
  document.querySelectorAll('[data-auth-mode]').forEach((tab) => tab.classList.toggle('active', tab === button));
  document.querySelector('.auth-signup-fields').hidden = !signup;
  document.querySelector('#auth-form label:first-of-type').firstChild.textContent = signup ? 'Email' : 'Email or username';
  document.querySelector('.auth-submit').textContent = signup ? 'Create account' : 'Log in';
  document.getElementById('auth-title').textContent = signup ? 'Find your people.' : 'Come on in.';
  document.getElementById('auth-error').hidden = true;
}));
document.getElementById('fill-demo')?.addEventListener('click', () => {
  const form = document.getElementById('auth-form');
  form.elements.identity.value = currentUser.email;
  form.elements.password.value = currentUser.password;
});
document.getElementById('show-password')?.addEventListener('click', (event) => {
  const input = document.querySelector('#auth-form [name="password"]');
  input.type = input.type === 'password' ? 'text' : 'password';
  event.currentTarget.textContent = input.type === 'password' ? 'Show' : 'Hide';
});
document.getElementById('auth-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const identity = form.elements.identity.value.trim().toLowerCase().replace(/^@/, '');
  const error = document.getElementById('auth-error');
  if (identity !== currentUser.email.toLowerCase() && identity !== currentUser.handle.toLowerCase()) {
    error.textContent = 'That email or username is not available in this local demo.';
    error.hidden = false;
    return;
  }
  if (form.elements.password.value !== currentUser.password) {
    error.textContent = 'That password does not match this account.';
    error.hidden = false;
    return;
  }
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;
  switchView('feed');
  showToast('Welcome back.');
});

document.querySelectorAll('[data-settings]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-settings]').forEach((tab) => tab.classList.toggle('active', tab === button));
  document.querySelectorAll('[data-settings-panel]').forEach((panel) => { panel.hidden = panel.dataset.settingsPanel !== button.dataset.settings; });
}));

const settingsProfileForm = document.getElementById('settings-profile-form');
if (settingsProfileForm) {
  const profileFields = settingsProfileForm.elements;
  profileFields.name.value = currentUser.name;
  profileFields.username.value = currentUser.handle;
  profileFields.bio.value = currentUser.bio;
  profileFields.location.value = currentUser.location || '';
  profileFields.website.value = currentUser.website || '';
  profileFields.avatar.value = currentUser.photo.startsWith('data:') ? '' : currentUser.photo;
  settingsProfileForm.addEventListener('submit', (event) => {
    event.preventDefault();
    currentUser.name = profileFields.name.value.trim() || defaultProfile.name;
    currentUser.handle = profileFields.username.value.trim().replace(/^@/, '') || defaultProfile.handle;
    currentUser.bio = profileFields.bio.value.trim();
    currentUser.location = profileFields.location.value.trim();
    currentUser.website = profileFields.website.value.trim();
    if (profileFields.avatar.value.trim()) currentUser.photo = profileFields.avatar.value.trim();
    localStorage.setItem('avaj-profile', JSON.stringify(currentUser));
    applyProfile();
    showToast('Account settings saved.');
  });
}

document.getElementById('email-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = event.currentTarget.elements.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Enter a valid email address.');
  currentUser.email = email;
  localStorage.setItem('avaj-profile', JSON.stringify(currentUser));
  event.currentTarget.reset();
  showToast('Email address updated.');
});
document.getElementById('password-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const { current, next } = event.currentTarget.elements;
  if (current.value !== currentUser.password) return showToast('Current password doesn’t match.');
  if (next.value.length < 6) return showToast('Password must be at least 6 characters.');
  currentUser.password = next.value;
  localStorage.setItem('avaj-profile', JSON.stringify(currentUser));
  event.currentTarget.reset();
  showToast('Password changed.');
});
document.getElementById('delete-account')?.addEventListener('click', () => {
  if (!window.confirm('Delete your account and its posts from this browser? This cannot be undone.')) return;
  localStorage.removeItem('avaj-profile');
  localStorage.removeItem('avaj-posts');
  localStorage.removeItem('avaj-saved-posts');
  localStorage.removeItem('avaj-pinned-posts');
  logOut();
});

const settingsLogout = document.createElement('button');
settingsLogout.id = 'settings-logout';
settingsLogout.type = 'button';
settingsLogout.className = 'danger-button settings-logout';
settingsLogout.textContent = 'Log out';
settingsLogout.addEventListener('click', logOut);
document.querySelector('[data-settings-panel="security"]')?.append(settingsLogout);
applyProfile();
renderSuggestions();
renderFeed();

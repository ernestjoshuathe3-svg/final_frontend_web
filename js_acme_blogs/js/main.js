const apiUrl = 'https://jsonplaceholder.typicode.com';

function createElemWithText(tagName = 'p', textContent = '', className) {
  const element = document.createElement(tagName);
  element.textContent = textContent;
  if (className) element.className = className;
  return element;
}

function createSelectOptions(users) {
  if (!users) return undefined;
  return users.map(user => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = user.name;
    return option;
  });
}

function toggleCommentSection(postId) {
  if (!postId) return undefined;
  const section = document.querySelector(`section[data-post-id="${postId}"]`);
  if (!section) return null;
  section.classList.toggle('hide');
  return section;
}

function toggleCommentButton(postId) {
  if (!postId) return undefined;
  const button = document.querySelector(`button[data-post-id="${postId}"]`);
  if (!button) return null;
  button.textContent =
    button.textContent === 'Show Comments' ? 'Hide Comments' : 'Show Comments';
  return button;
}

function deleteChildElements(parentElement) {
  if (!parentElement || !(parentElement instanceof HTMLElement)) return undefined;
  let child = parentElement.lastElementChild;
  while (child) {
    parentElement.removeChild(child);
    child = parentElement.lastElementChild;
  }
  return parentElement;
}

function toggleComments(event, postId) {
  if (!event || !postId) return undefined;

  if (event.target && event.target.dataset && event.target.dataset.postId) {
    event.target.listener = true;
  }

  const section = toggleCommentSection(postId);
  const button = toggleCommentButton(postId);
  return [section, button];
}

function addButtonListeners() {
  const main = document.querySelector('main');
  const buttons = main.querySelectorAll('button');

  if (buttons.length) {
    buttons.forEach(button => {
      const postId = button.dataset.postId;
      if (postId) {
        button.addEventListener('click', function (event) {
          return toggleComments(event, postId);
        });
      }
    });
  }

  return buttons;
}

function removeButtonListeners() {
  const main = document.querySelector('main');
  if (!main) return document.querySelectorAll('.__none__');
  const buttons = main.querySelectorAll('button');
  buttons.forEach(button => {
    const postId = button.dataset.postId;
    if (postId) {
      button.removeEventListener('click', function (event) {
        return toggleComments(event, postId);
      });
    }
  });
  return buttons;
}

function createComments(comments) {
  if (!comments) return undefined;
  const fragment = document.createDocumentFragment();
  const list = Array.isArray(comments) ? comments : [];
  list.forEach(comment => {
    const article = document.createElement('article');
    article.appendChild(createElemWithText('h3', comment.name));
    article.appendChild(createElemWithText('p', comment.body));
    article.appendChild(createElemWithText('p', `From: ${comment.email}`));
    fragment.appendChild(article);
  });
  return fragment;
}

function populateSelectMenu(users) {
  if (!users) return undefined;
  const selectMenu = document.querySelector('#selectMenu');
  const options = createSelectOptions(users);
  options.forEach(option => selectMenu.appendChild(option));
  return selectMenu;
}

async function getUsers() {
  const response = await fetch(`${apiUrl}/users`);
  return response.json();
}

async function getUserPosts(userId) {
  if (!userId) return undefined;
  const response = await fetch(`${apiUrl}/posts?userId=${userId}`);
  return response.json();
}

async function getUser(userId) {
  if (!userId) return undefined;
  const response = await fetch(`${apiUrl}/users/${userId}`);
  return response.json();
}

async function getPostComments(postId) {
  if (!postId) return undefined;
  const response = await fetch(`${apiUrl}/comments?postId=${postId}`);
  return response.json();
}

async function displayComments(postId) {
  if (!postId) return undefined;

  const section = document.createElement('section');
  section.dataset.postId = postId;
  section.classList.add('comments', 'hide');

  const comments = await getPostComments(postId);
  const fragment = createComments(comments);

  if (fragment) section.appendChild(fragment);

  return section;
}

async function createPosts(posts) {
  if (!posts) return undefined;

  const fragment = document.createDocumentFragment();

  for (const post of posts) {
    const article = document.createElement('article');
    const h2 = createElemWithText('h2', post.title);
    const p1 = createElemWithText('p', post.body);
    const p2 = createElemWithText('p', `Post ID: ${post.id}`);

    const author = await getUser(post.userId);
    const p3 = createElemWithText(
      'p',
      `Author: ${author.name} with ${author.company.name}`
    );
    const p4 = createElemWithText('p', author.company.catchPhrase);

    const button = createElemWithText('button', 'Show Comments');
    button.dataset.postId = post.id;

    const section = await displayComments(post.id);

    article.appendChild(h2);
    article.appendChild(p1);
    article.appendChild(p2);
    article.appendChild(p3);
    article.appendChild(p4);
    article.appendChild(button);
    article.appendChild(section);

    fragment.appendChild(article);
  }

  return fragment;
}

async function displayPosts(posts) {
  const main = document.querySelector('main');
  if (!posts) {
    const p = createElemWithText(
      'p',
      'Select an Employee to display their posts.',
      'default-text'
    );
    if (main) main.appendChild(p);
    return p;
  }
  const fragment = await createPosts(posts);
  if (main) main.appendChild(fragment);
  return fragment;
}

async function refreshPosts(posts) {
  if (!posts) return undefined;
  const removeButtons = removeButtonListeners();
  const mainEl = document.querySelector('main');
  const main = mainEl ? deleteChildElements(mainEl) : undefined;
  const display = await displayPosts(posts);
  const addButtons = addButtonListeners();
  return [removeButtons, main, display, addButtons];
}

async function selectMenuChangeEventHandler(event) {
  if (!event) return undefined;
  const selectMenu = document.querySelector('#selectMenu');
  selectMenu.disabled = true;
  const rawValue = event.target && event.target.value;
  const userId = rawValue && !isNaN(rawValue) ? rawValue : 1;
  const posts = await getUserPosts(userId);
  const refreshPostsArray = await refreshPosts(posts);
  selectMenu.disabled = false;
  return [userId, posts, refreshPostsArray];
}

async function initPage() {
  const users = await getUsers();
  const select = populateSelectMenu(users);
  return [users, select];
}

async function initApp() {
  await initPage();
  const selectMenu = document.querySelector('#selectMenu');
  if (selectMenu) selectMenu.addEventListener('change', selectMenuChangeEventHandler);
}

document.addEventListener('DOMContentLoaded', initApp);
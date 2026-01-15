let pageUrls = {
about: '/index.html?about',
contact: '/index.html?contact',
gallery: '/index.html?gallery'
};

function OnStartUp() {
popStateHandler();
}
OnStartUp();

document.querySelector('#about-link').addEventListener('click', () => {
history.pushState({ page: 'about' }, 'about', '?about');
RenderAboutPage();
});

document.querySelector('#contact-link').addEventListener('click', () => {
history.pushState({ page: 'contact' }, 'contact', '?contact');
RenderContactPage();
});

document.querySelector('#gallery-link').addEventListener('click', () => {
history.pushState({ page: 'gallery' }, 'gallery', '?gallery');
RenderGalleryPage();
});

document.getElementById('theme-toggle').addEventListener('click', () => {
document.body.classList.toggle('dark-mode');
});

function RenderAboutPage() {
document.querySelector('main').innerHTML = `
<h1 class="title">About Me</h1>
<p>Lorem Ipsum is simply dummy text of the printing and typesetting industry...</p>`;
}

function RenderContactPage() {
document.querySelector('main').innerHTML = `
<h1 class="title">Contact with me</h1>
<form id="contact-form">
<input type="text" id="name" placeholder="Name" required>
<input type="email" id="email" placeholder="Email" required>
<textarea id="message" placeholder="Message" required></textarea>
<div class="g-recaptcha" data-sitekey="YOUR_SITE_KEY"></div>
<button type="submit">Send</button>
</form>`;

document.getElementById('contact-form').addEventListener('submit', e => {
e.preventDefault();
alert('Form submitted!');
});
}

function RenderGalleryPage() {
document.querySelector('main').innerHTML = `
<h1 class="title">Gallery</h1>
<div class="gallery" id="gallery"></div>`;
loadImages();
}

function loadImages() {
const gallery = document.getElementById('gallery');
for (let i = 1; i <= 9; i++) {
const img = document.createElement('img');
img.dataset.src = `https://picsum.photos/300/300?random=${i}`;
img.loading = 'lazy';
gallery.appendChild(img);
}
const observer = new IntersectionObserver(entries => {
entries.forEach(entry => {
if (entry.isIntersecting) {
fetch(entry.target.dataset.src)
.then(res => res.blob())
.then(blob => {
entry.target.src = URL.createObjectURL(blob);
});
observer.unobserve(entry.target);
}
});
});
document.querySelectorAll('.gallery img').forEach(img => observer.observe(img));
gallery.addEventListener('click', e => {
if (e.target.tagName === 'IMG') openModal(e.target.src);
});
}

function openModal(src) {
const modal = document.getElementById('modal');
document.getElementById('modal-img').src = src;
modal.style.display = 'flex';
}

document.getElementById('modal-close').onclick = () => {
document.getElementById('modal').style.display = 'none';
};

document.getElementById('modal').onclick = e => {
if (e.target.id === 'modal') {
document.getElementById('modal').style.display = 'none';
}
};

function popStateHandler() {
let loc = window.location.href.toString().split(window.location.host)[1];
if (loc === pageUrls.contact) RenderContactPage();
if (loc === pageUrls.about) RenderAboutPage();
if (loc === pageUrls.gallery) RenderGalleryPage();
}

window.onpopstate = popStateHandler;

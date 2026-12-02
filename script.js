const gallery = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

let photoList = [];
let current = 0;

function showPhoto(index) {
  current = (index + photoList.length) % photoList.length;
  const photo = photoList[current];
  lightboxImg.src = photo.file;
  lightboxImg.alt = photo.title;
  lightboxCaption.textContent = photo.title;
}

function openLightbox(index) {
  showPhoto(index);
  lightbox.classList.add("open");
}

function closeLightbox() {
  lightbox.classList.remove("open");
}

// Fade each card in when it scrolls into view
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: "0px 0px -80px 0px"
});

fetch("photos.json")
  .then(response => response.json())
  .then(photos => {
    photoList = photos;

    photos.forEach((photo, index) => {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.index = index;

      const img = document.createElement("img");
      img.src = photo.file;
      img.alt = photo.title;
      img.loading = "lazy";

      const caption = document.createElement("p");
      caption.textContent = photo.title;

      // 3D tilt following the mouse
      card.addEventListener("mousemove", event => {
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        card.style.setProperty("--ry", x * 10 + "deg");
        card.style.setProperty("--rx", -y * 10 + "deg");
      });
      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });

      card.addEventListener("click", () => openLightbox(index));

      card.appendChild(img);
      card.appendChild(caption);
      gallery.appendChild(card);
      observer.observe(card);
    });
  })
  .catch(error => {
    gallery.textContent = "Could not load photos.";
    console.error(error);
  });

// Lightbox controls
lightbox.addEventListener("click", closeLightbox);

document.getElementById("prev").addEventListener("click", event => {
  event.stopPropagation();
  showPhoto(current - 1);
});

document.getElementById("next").addEventListener("click", event => {
  event.stopPropagation();
  showPhoto(current + 1);
});

document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showPhoto(current - 1);
  if (event.key === "ArrowRight") showPhoto(current + 1);
});

const glow = document.querySelector(".cursor-glow");
let mouseX = 0, mouseY = 0;   // where the mouse really is
let glowX = 0, glowY = 0;     // where the glow currently is

document.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  glow.style.opacity = 1;     // reveal the glow once the mouse moves
});

function animateGlow() {
  // move 10% of the remaining distance each frame, which creates the smooth trailing effect
  glowX += (mouseX - glowX) * 0.1;
  glowY += (mouseY - glowY) * 0.1;
  glow.style.left = glowX + "px";
  glow.style.top = glowY + "px";
  requestAnimationFrame(animateGlow);  // run again on the next frame (about 60 times a second)
}
animateGlow();

/* =========================================
   SNAPVAULT - CONFIGURATION
========================================= */

const API_BASE =
  "https://q2c0bzh0fa.execute-api.ap-south-1.amazonaws.com";

const UPLOAD_API = `${API_BASE}/generate-upload-url`;
const PHOTOS_API = `${API_BASE}/photos`;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png"
];

/* =========================================
   GALLERY ELEMENTS
========================================= */

const gallery = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

let photoList = [];
let current = 0;


/* =========================================
   GALLERY ANIMATION
========================================= */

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


/* =========================================
   RENDER GALLERY
========================================= */

function renderGallery() {
  gallery.innerHTML = "";

  if (photoList.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent =
      "No photos yet. Upload your first photo above!";
    gallery.appendChild(empty);
    return;
  }

  photoList.forEach((photo, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.index = index;

    const img = document.createElement("img");
    img.src = photo.file;
    img.alt = photo.title || "SnapVault photo";
    img.loading = "lazy";

    img.onerror = () => {
      console.error("Image loading failed:", photo.key);
    };

    const caption = document.createElement("p");
    caption.textContent = photo.title || "Uploaded photo";

    // 3D hover effect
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

    card.addEventListener("click", () => {
      openLightbox(index);
    });

    card.appendChild(img);
    card.appendChild(caption);

    gallery.appendChild(card);
    observer.observe(card);
  });
}


/* =========================================
   LOAD PHOTOS FROM GET /photos
========================================= */

async function loadUploadedPhotos() {
  const response = await fetch(PHOTOS_API, {
    method: "GET",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Could not load photos.");
  }

  const data = await response.json();

  photoList = (data.photos || [])
    .map(photo => ({
      file: photo.url || photo.file,

      title:
        photo.title ||
        photo.fileName ||
        photo.originalFilename ||
        photo.originalFileName ||
        "Uploaded photo",

      key: photo.key,

      uploadedAt: photo.uploadedAt
    }))
    .filter(photo => photo.file);

  // OLDEST FIRST - NEWEST LAST
  photoList.sort((a, b) => {
    const timeA = a.uploadedAt
      ? new Date(a.uploadedAt).getTime()
      : 0;

    const timeB = b.uploadedAt
      ? new Date(b.uploadedAt).getTime()
      : 0;

    return timeA - timeB;
  });

  renderGallery();
}


async function loadGallery() {
  try {
    await loadUploadedPhotos();
  } catch (error) {
    console.error("Gallery error:", error);

    setStatus(
      "Could not load the gallery. Please refresh the page.",
      "error"
    );
  }
}


/* =========================================
   LIGHTBOX
========================================= */

function showPhoto(index) {
  if (photoList.length === 0) return;

  current = (index + photoList.length) % photoList.length;

  const photo = photoList[current];

  lightboxImg.src = photo.file;
  lightboxImg.alt = photo.title || "SnapVault photo";

  lightboxCaption.textContent =
    photo.title || "Uploaded photo";
}


function openLightbox(index) {
  showPhoto(index);
  lightbox.classList.add("open");
}


function closeLightbox() {
  lightbox.classList.remove("open");
}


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


/* =========================================
   CURSOR GLOW
========================================= */

const glow = document.querySelector(".cursor-glow");

let mouseX = 0;
let mouseY = 0;
let glowX = 0;
let glowY = 0;

if (glow) {
  document.addEventListener("mousemove", event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    glow.style.opacity = 1;
  });

  function animateGlow() {
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;

    glow.style.left = glowX + "px";
    glow.style.top = glowY + "px";

    requestAnimationFrame(animateGlow);
  }

  animateGlow();
}


/* =========================================
   UPLOAD ELEMENTS
========================================= */

const photoInput = document.getElementById("photo-input");
const uploadBtn = document.getElementById("upload-btn");
const uploadStatus = document.getElementById("upload-status");

const dropzone = document.getElementById("upload-dropzone");
const preview = document.getElementById("upload-preview");
const fileName = document.getElementById("file-name");

let selectedFile = null;
let previewURL = null;


/* =========================================
   STATUS MESSAGE
========================================= */

function setStatus(message, type = "") {
  uploadStatus.textContent = message;
  uploadStatus.className = type;
}


/* =========================================
   IMAGE PREVIEW
========================================= */

function clearPreview() {
  if (previewURL) {
    URL.revokeObjectURL(previewURL);
  }

  previewURL = null;
  selectedFile = null;

  preview.removeAttribute("src");
  preview.alt = "";

  dropzone.classList.remove("has-preview");
  fileName.classList.remove("has-file");

  fileName.textContent = "No file selected";
}


function selectFile(file) {
  if (!file) return;

  if (!ALLOWED_TYPES.includes(file.type)) {
    clearPreview();

    setStatus(
      "Please select a JPG or PNG image.",
      "error"
    );

    photoInput.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    clearPreview();

    setStatus(
      "Photo must be 5 MB or smaller.",
      "error"
    );

    photoInput.value = "";
    return;
  }

  if (previewURL) {
    URL.revokeObjectURL(previewURL);
  }

  selectedFile = file;
  previewURL = URL.createObjectURL(file);

  preview.src = previewURL;
  preview.alt = "Preview of " + file.name;

  fileName.textContent = file.name;
  fileName.classList.add("has-file");

  dropzone.classList.add("has-preview");

  setStatus("");
}


// Browse Files selection
photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];

  if (file) {
    selectFile(file);
  }
});


/* =========================================
   DRAG AND DROP
========================================= */

["dragenter", "dragover"].forEach(eventName => {
  dropzone.addEventListener(eventName, event => {
    event.preventDefault();
    event.stopPropagation();

    dropzone.classList.add("dragover");
  });
});


["dragleave", "drop"].forEach(eventName => {
  dropzone.addEventListener(eventName, event => {
    event.preventDefault();
    event.stopPropagation();

    dropzone.classList.remove("dragover");
  });
});


dropzone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];

  if (!file) return;

  const transfer = new DataTransfer();
  transfer.items.add(file);

  photoInput.files = transfer.files;

  selectFile(file);
});


/* =========================================
   UPLOAD PHOTO TO PRIVATE S3
========================================= */

uploadBtn.addEventListener("click", async () => {
  const file = selectedFile;

  if (!file) {
    setStatus("Please select a photo first.", "error");
    return;
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    setStatus(
      "Please select a JPG or PNG image.",
      "error"
    );
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setStatus(
      "Photo must be 5 MB or smaller.",
      "error"
    );
    return;
  }

  uploadBtn.disabled = true;

  let uploadCompleted = false;

  try {

    // STEP 1: Request presigned upload URL

    setStatus("Preparing your upload...", "uploading");

    const response = await fetch(UPLOAD_API, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Could not generate upload URL."
      );
    }

    if (!data.uploadUrl) {
      throw new Error(
        "Upload URL was not returned by the API."
      );
    }


    // STEP 2: Upload directly to private S3

    setStatus("Uploading your photo...", "uploading");

    const metadataValue = encodeURIComponent(file.name);

    const uploadResponse = await fetch(data.uploadUrl, {
      method: "PUT",

      headers: {
        "Content-Type": file.type,
        "x-amz-meta-original-filename": metadataValue
      },

      body: file
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text().catch(() => "");

      console.error("S3 upload response:", errorText);

      throw new Error(
        `S3 upload failed (${uploadResponse.status}). Check the S3 presigned URL and signed headers.`
      );
    }

    uploadCompleted = true;


    // STEP 3: Refresh gallery

    setStatus(
      "Upload successful! Updating gallery...",
      "uploading"
    );

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      await loadUploadedPhotos();

      setStatus(
        "Photo uploaded and added to your gallery!",
        "success"
      );

      clearPreview();
      photoInput.value = "";

    } catch (refreshError) {
      console.error("Gallery refresh error:", refreshError);

      setStatus(
        "Photo uploaded successfully! Refresh the page to see it.",
        "success"
      );
    }

    console.log("Uploaded S3 object:", data.key);

  } catch (error) {
    console.error("Upload error:", error);

    setStatus(
      uploadCompleted
        ? "Photo uploaded, but gallery refresh failed."
        : "Upload failed: " + error.message,
      "error"
    );

  } finally {
    uploadBtn.disabled = false;
  }
});


/* =========================================
   START WEBSITE
========================================= */

loadGallery();

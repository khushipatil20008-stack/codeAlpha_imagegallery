const filterButtons = document.querySelectorAll(".filter-btn");
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const photoCount = document.getElementById("photoCount");
const themeToggle = document.getElementById("themeToggle");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCategory = document.getElementById("lightboxCategory");
const lightboxCounter = document.getElementById("lightboxCounter");
const closeBtn = document.getElementById("closeBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let activeCategory = "all";
let visibleItems = [...galleryItems];
let currentIndex = 0;
let touchStartX = 0;

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  visibleItems = [];

  galleryItems.forEach((item) => {
    const category = item.dataset.category.toLowerCase();
    const caption = (item.dataset.caption || "").toLowerCase();
    const matchesCategory = activeCategory === "all" || category === activeCategory;
    const matchesSearch = !query || caption.includes(query) || category.includes(query);

    const isVisible = matchesCategory && matchesSearch;
    item.classList.toggle("hidden", !isVisible);
    if (isVisible) visibleItems.push(item);
  });

  const count = visibleItems.length;
  photoCount.textContent = `Showing ${count} ${count === 1 ? "photo" : "photos"}`;
  emptyState.classList.toggle("hidden", count > 0);
}

function updateLightbox() {
  if (!visibleItems.length) return;
  const item = visibleItems[currentIndex];
  const img = item.querySelector("img");
  const caption = item.dataset.caption || img.alt || "";
  const category = item.dataset.category || "";

  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = caption;
  lightboxCategory.textContent = category.charAt(0).toUpperCase() + category.slice(1);
  lightboxCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
}

function openLightbox(index) {
  currentIndex = index;
  updateLightbox();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

function showNext() {
  if (!visibleItems.length) return;
  currentIndex = (currentIndex + 1) % visibleItems.length;
  updateLightbox();
}

function showPrev() {
  if (!visibleItems.length) return;
  currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
  updateLightbox();
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    const idx = visibleItems.indexOf(item);
    if (idx !== -1) openLightbox(idx);
  });
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    applyFilters();
  });
});

searchInput.addEventListener("input", applyFilters);

themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-theme");
  themeToggle.textContent = isLight ? "🌙 Dark" : "☀️ Light";
});

closeBtn.addEventListener("click", closeLightbox);
nextBtn.addEventListener("click", showNext);
prevBtn.addEventListener("click", showPrev);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") showNext();
  if (e.key === "ArrowLeft") showPrev();
});

lightbox.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

lightbox.addEventListener("touchend", (e) => {
  const touchEndX = e.changedTouches[0].screenX;
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 50) {
    if (diff > 0) showNext();
    else showPrev();
  }
});
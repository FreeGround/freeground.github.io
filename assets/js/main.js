// FreeGround project page: lazy videos, motivation carousel, hero demos, gallery filters, result tables, BibTeX copy.

// Videos with data-src load only when near the viewport; looping muted ones play while visible.
const lazyVideos = document.querySelectorAll("video[data-src]");
const visible = new IntersectionObserver((entries) => {
  for (const { target: video, isIntersecting } of entries) {
    if (isIntersecting && !video.src) {
      video.src = video.dataset.src;
    }
    if (!video.loop || !video.muted || video.closest("[hidden]")) continue;
    if (isIntersecting) video.play().catch(() => {});   // autoplay can be refused (e.g. data saver)
    else video.pause();
  }
}, { rootMargin: "200px 0px" });
lazyVideos.forEach((video) => visible.observe(video));

// Motivation carousel: the centred clip plays; when it ends the next one comes in.
const carousel = document.querySelector("#why .carousel");
const track = carousel.querySelector(".track");
const slides = [...track.children];
const dots = slides.map((slide, i) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", `Example ${i + 1}`);
  dot.addEventListener("click", () => show(i));
  document.querySelector("#why .dots").append(dot);
  return dot;
});
let active = -1;
let carouselVisible = false;
function show(i) {
  const slide = slides[(i + slides.length) % slides.length];
  track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2, behavior: "smooth" });
}
function activate(i) {
  if (i === active) return;
  active = i;
  slides.forEach((slide, j) => {
    slide.classList.toggle("active", j === i);
    dots[j].classList.toggle("active", j === i);
    const video = slide.querySelector("video");
    if (j !== i) { video.pause(); return; }
    if (!video.src) video.src = video.dataset.src;
    video.currentTime = 0;
    if (carouselVisible) video.play().catch(() => {});
  });
}
slides.forEach((slide, i) => slide.querySelector("video").addEventListener("ended", () => show(i + 1)));
const centred = new IntersectionObserver((entries) => {
  for (const entry of entries) if (entry.isIntersecting) activate(slides.indexOf(entry.target));
}, { root: track, threshold: 0.6 });
slides.forEach((slide) => centred.observe(slide));
new IntersectionObserver(([entry]) => {
  carouselVisible = entry.isIntersecting;
  const video = slides[Math.max(active, 0)].querySelector("video");
  if (!carouselVisible) { video.pause(); return; }
  if (!video.src) video.src = video.dataset.src;
  video.play().catch(() => {});
}, { threshold: 0.3 }).observe(carousel);
carousel.querySelector(".prev").addEventListener("click", () => show(active - 1));
carousel.querySelector(".next").addEventListener("click", () => show(active + 1));

// Gallery filters.
const filters = document.querySelectorAll("#gallery [data-filter]");
filters.forEach((button) => button.addEventListener("click", () => {
  filters.forEach((b) => b.classList.toggle("active", b === button));
  const tag = button.dataset.filter;
  document.querySelectorAll("#gallery .card").forEach((card) => {
    card.hidden = tag !== "all" && !card.dataset.tags.split(" ").includes(tag);
  });
}));

// Lightbox: a gallery card opens large with its query; a hero demo opens as a large video with controls.
const lightbox = document.querySelector(".lightbox");
const boxImage = lightbox.querySelector("img");
const boxVideo = lightbox.querySelector("video");
function openBox({ image, video, caption }) {
  boxImage.hidden = !image;
  boxVideo.hidden = !video;
  if (image) boxImage.src = image;
  if (video) { boxVideo.src = video; boxVideo.play().catch(() => {}); }
  lightbox.querySelector("p").textContent = caption;
  lightbox.showModal();
}
document.querySelectorAll("#gallery .card").forEach((card) => card.addEventListener("click", () => openBox({
  image: card.querySelector("img").src,
  caption: `\u201c${card.querySelector("q").textContent}\u201d \u00b7 ${card.querySelector(".views").textContent}`,
})));
// Hero demos autoplay muted (browsers block sound without a click); a cell's speaker turns its sound on and the
// others' off; a click elsewhere on a cell opens it large, with sound.
function soundOnly(video) {
  document.querySelectorAll("#demo .demo").forEach((demo) => {
    const v = demo.querySelector("video");
    v.muted = v !== video;
    demo.querySelector(".sound").setAttribute("aria-pressed", String(v === video));
    demo.querySelector(".sound").setAttribute("aria-label", v === video ? "Sound off" : "Sound on");
  });
}
document.querySelectorAll("#demo .demo").forEach((demo) => {
  const cell = demo.querySelector("video");
  demo.querySelector(".sound").addEventListener("click", (e) => {
    e.stopPropagation();
    soundOnly(cell.muted ? cell : null);
    cell.play().catch(() => {});
  });
  demo.addEventListener("click", () => {
    soundOnly(null);
    boxVideo.muted = false;
    openBox({ video: cell.currentSrc, caption: demo.querySelector("figcaption").textContent });
    boxVideo.addEventListener("loadedmetadata", () => { boxVideo.currentTime = cell.currentTime; }, { once: true });
  });
});
lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.closest(".close")) lightbox.close(); });
lightbox.addEventListener("close", () => { boxVideo.pause(); boxVideo.removeAttribute("src"); boxVideo.load(); });

// Result tables: a group header folds or unfolds its rows.
document.querySelectorAll(".group-toggle").forEach((toggle) => toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(open));
  const group = toggle.closest("tr").dataset.group;
  toggle.closest("tbody").querySelectorAll(`tr[data-in="${group}"]`).forEach((row) => { row.hidden = !open; });
}));

// BibTeX copy.
const copy = document.querySelector(".copy");
copy.addEventListener("click", async () => {
  await navigator.clipboard.writeText(document.querySelector(".bibtex code").textContent);
  copy.textContent = "Copied";
  setTimeout(() => { copy.textContent = "Copy"; }, 1600);
});

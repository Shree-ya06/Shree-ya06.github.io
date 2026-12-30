const root = document.documentElement;
const introCurtain = document.getElementById("introCurtain");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const scrollProgress = document.getElementById("scrollProgress");
const copyEmailBtn = document.getElementById("copyEmailBtn");
const toast = document.getElementById("toast");
const topBtn = document.getElementById("topBtn");

document.getElementById("year").textContent = new Date().getFullYear();

// Theme Toggle
const savedTheme = localStorage.getItem("theme") || "dark";
root.setAttribute("data-theme", savedTheme);
themeIcon.textContent = savedTheme === "dark" ? "☀️" : "🌙";

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
});

// Mobile Menu
menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => navLinks.classList.remove("open"))
);

// Animated Number Counter
function animateNumber(el) {
  const target = parseFloat(el.getAttribute("data-count"));
  const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
  const suffix = el.getAttribute("data-suffix") || "";
  const obj = { val: 0 };
  if (window.gsap) {
    gsap.to(obj, {
      val: target,
      duration: 1.3,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = obj.val.toFixed(decimals) + suffix;
      },
    });
  } else {
    el.textContent = target.toFixed(decimals) + suffix;
  }
}

// GSAP + ScrollTrigger Motion Engine
function initMotion() {
  setTimeout(() => {
    introCurtain.classList.add("hide");

    if (window.gsap) {
      if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

      gsap.from(".gsap-hero", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        onStart: () => {
          document.querySelectorAll(".metrics-strip [data-count]").forEach(animateNumber);
        },
      });

      document.querySelectorAll(".gsap-reveal").forEach((el) => {
        gsap.from(el, {
          y: 42,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    } else {
      document.querySelectorAll(".metrics-strip [data-count]").forEach(animateNumber);
    }
  }, 420);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMotion);
} else {
  initMotion();
}

// Three.js Subtle Orbiting Particle & Halo Backdrop
function initThreeStage() {
  const stage = document.getElementById("stage3d");
  const canvas = document.getElementById("threeCanvas");
  if (!stage || !canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, stage.clientWidth / stage.clientHeight, 0.1, 100);
  camera.position.z = 5.2;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);

  const group = new THREE.Group();
  scene.add(group);

  const wireGeo = new THREE.IcosahedronGeometry(2.25, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xf472b6,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
  });
  const cage = new THREE.Mesh(wireGeo, wireMat);
  group.add(cage);

  const pCount = 160;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 2.4 + Math.random() * 1.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.045 });
  group.add(new THREE.Points(pGeo, pMat));

  window.addEventListener("resize", () => {
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight);
  });

  function render3D() {
    group.rotation.y += 0.0035;
    group.rotation.x += 0.0015;
    cage.rotation.y -= 0.0025;
    renderer.render(scene, camera);
    requestAnimationFrame(render3D);
  }
  render3D();
}
window.addEventListener("load", initThreeStage);

// 3D Perspective Tilt on Cards
document.querySelectorAll(".tilt-3d").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top - rect.height / 2) / rect.height) * -6;
    const ry = ((e.clientX - rect.left - rect.width / 2) / rect.width) * 6;
    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

// Scroll Progress + Timeline Fill + Active Nav + Back-to-Top
const timelineWrap = document.getElementById("timelineWrap");
const timelineFill = document.getElementById("timelineFill");
const sections = document.querySelectorAll("section[id]");

window.addEventListener(
  "scroll",
  () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${docHeight > 0 ? (scrollTop / docHeight) * 100 : 0}%`;

    topBtn.classList.toggle("show", scrollTop > 420);

    if (timelineWrap && timelineFill) {
      const rect = timelineWrap.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.72;
      const progress = Math.min(1, Math.max(0, (viewMid - rect.top) / rect.height));
      timelineFill.style.height = `${progress * 100}%`;
    }

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 160) currentId = sec.id;
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-nav") === currentId);
    });
  },
  { passive: true }
);

topBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Skills Filter
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.getAttribute("data-filter");
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".skill-tile").forEach((tile) => {
      const match = filter === "all" || tile.getAttribute("data-cat") === filter;
      tile.classList.toggle("hidden", !match);
    });
  });
});

// Custom Cursor
const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
let mx = 0, my = 0, rx = 0, ry = 0;

if (window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    cursorDot.style.opacity = "1"; cursorRing.style.opacity = "1";
    cursorDot.style.left = `${mx}px`; cursorDot.style.top = `${my}px`;
  });
  function animateCursor() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    cursorRing.style.left = `${rx}px`; cursorRing.style.top = `${ry}px`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursorRing.classList.add("active"));
    el.addEventListener("mouseleave", () => cursorRing.classList.remove("active"));
  });
}

// Magnetic Hover
document.querySelectorAll(".magnetic").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
    el.style.transform = `translate(${x}px, ${y}px)`;
  });
  el.addEventListener("mouseleave", () => { el.style.transform = ""; });
});

// Automatic 2.5s Slideshow
document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll(".ss-slide"));
  const dots = Array.from(carousel.querySelectorAll(".ss-dot"));
  const prevBtn = carousel.querySelector(".ss-prev");
  const nextBtn = carousel.querySelector(".ss-next");
  const captionBar = carousel.querySelector("[data-caption-bar]");
  let idx = 0;

  function showSlide(nextIdx) {
    idx = (nextIdx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    if (captionBar) captionBar.textContent = slides[idx].getAttribute("data-caption") || "";
  }

  prevBtn.addEventListener("click", () => showSlide(idx - 1));
  nextBtn.addEventListener("click", () => showSlide(idx + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => showSlide(i)));

  let paused = false;
  carousel.addEventListener("mouseenter", () => (paused = true));
  carousel.addEventListener("mouseleave", () => (paused = false));
  setInterval(() => { if (!paused) showSlide(idx + 1); }, 2500);
});

// Copy Email
copyEmailBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("shreeyapoojary3@gmail.com");
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
  } catch {
    window.location.href = "mailto:shreeyapoojary3@gmail.com";
  }
});

// Auto-Tour Presentation Mode
const tourBtn = document.getElementById("tourBtn");
let touring = false;
let tourRaf = null;

function stopTour() {
  touring = false;
  if (tourRaf) cancelAnimationFrame(tourRaf);
  tourBtn.classList.remove("active");
  tourBtn.textContent = "▶ Auto-Tour";
}

function stepTour() {
  if (!touring) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (window.scrollY >= maxScroll - 2) { stopTour(); return; }
  window.scrollBy(0, 1.35);
  tourRaf = requestAnimationFrame(stepTour);
}

tourBtn.addEventListener("click", () => {
  if (touring) {
    stopTour();
  } else {
    if (window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 10) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    touring = true;
    tourBtn.classList.add("active");
    tourBtn.textContent = "⏸ Pause Tour";
    tourRaf = requestAnimationFrame(stepTour);
  }
});

window.addEventListener("wheel", () => { if (touring) stopTour(); }, { passive: true });
window.addEventListener("touchstart", () => { if (touring) stopTour(); }, { passive: true });

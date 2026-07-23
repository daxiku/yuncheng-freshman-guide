const checklistGroups = [
  {
    title: "证件资料",
    icon: "files",
    items: [
      "录取通知书原件及复印件",
      "身份证原件及正反面复印件",
      "高考准考证",
      "学籍档案（保持密封）",
      "团员档案或党员组织关系材料",
      "一寸、两寸免冠证件照",
      "银行卡及少量现金"
    ]
  },
  {
    title: "生活用品",
    icon: "shirt",
    items: [
      "当季换洗衣物与舒适运动鞋",
      "牙刷、牙膏、毛巾和洗护用品",
      "被褥、床单、枕头等床品",
      "衣架、挂钩和小型收纳用品",
      "雨伞与便携水杯",
      "符合安全标准的插排",
      "柜门或抽屉用小锁"
    ]
  },
  {
    title: "学习设备",
    icon: "notebook-tabs",
    items: [
      "手机、充电器和充电宝",
      "笔记本电脑（按专业需要）",
      "U盘或移动存储设备",
      "笔记本、签字笔和文件夹",
      "双肩背包与护眼台灯"
    ]
  },
  {
    title: "医药保健",
    icon: "briefcase-medical",
    items: [
      "个人常用药和处方药",
      "感冒、肠胃与晕车常用药",
      "创可贴、碘伏棉签",
      "防蚊用品和口罩"
    ]
  },
  {
    title: "军训准备",
    icon: "sun",
    items: [
      "SPF50+防晒霜",
      "舒适鞋垫",
      "大容量水杯",
      "纸巾、湿巾和润喉糖"
    ]
  },
  {
    title: "到校再购",
    icon: "shopping-basket",
    items: [
      "脸盆、垃圾桶与垃圾袋",
      "洗衣液、卫生纸等消耗品",
      "宿舍实际需要的收纳用品"
    ]
  }
];

const ui = {
  progress: document.querySelector("#scrollProgress"),
  header: document.querySelector("#siteHeader"),
  menu: document.querySelector("#menuSheet"),
  toc: document.querySelector("#tocList"),
  checklist: document.querySelector("#checklistGrid"),
  checkCount: document.querySelector("#checkCount"),
  checkProgress: document.querySelector("#checkProgress"),
  lightbox: document.querySelector("#lightbox"),
  lightboxImage: document.querySelector("#lightboxImage"),
  toast: document.querySelector("#toast")
};

const storageKey = "ycu-freshman-checklist-v1";
let savedChecks = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
let toastTimer;

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove("show"), 1800);
}

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("dialog-open");
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
  if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
}

function renderChecklist() {
  ui.checklist.innerHTML = checklistGroups.map((group, groupIndex) => `
    <section class="check-group" aria-labelledby="check-group-${groupIndex}">
      <h3 id="check-group-${groupIndex}"><i data-lucide="${group.icon}"></i>${group.title}</h3>
      <div>
        ${group.items.map((item, itemIndex) => {
          const id = `check-${groupIndex}-${itemIndex}`;
          return `<label for="${id}">
            <input id="${id}" type="checkbox" data-check-id="${id}" ${savedChecks.has(id) ? "checked" : ""}>
            <span>${item}</span>
          </label>`;
        }).join("")}
      </div>
    </section>
  `).join("");
  updateChecklist();
  refreshIcons();
}

function updateChecklist() {
  const total = checklistGroups.reduce((sum, group) => sum + group.items.length, 0);
  const checked = savedChecks.size;
  ui.checkCount.textContent = `已备 ${checked} / ${total}`;
  ui.checkProgress.style.width = `${total ? checked / total * 100 : 0}%`;
}

function buildToc() {
  const sections = [...document.querySelectorAll("[data-title]")];
  ui.toc.innerHTML = sections.map((section, index) => `
    <a href="#${section.id}"><span>${String(index + 1).padStart(2, "0")}</span><strong>${section.dataset.title}</strong></a>
  `).join("");
}

function setupLightbox() {
  document.querySelectorAll("[data-lightbox]").forEach(trigger => {
    if (trigger.tagName !== "BUTTON") {
      trigger.setAttribute("role", "button");
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("aria-label", `查看大图：${trigger.querySelector("img")?.alt || "校园照片"}`);
    }

    const open = () => {
      ui.lightboxImage.src = trigger.dataset.lightbox;
      openDialog(ui.lightbox);
    };

    trigger.addEventListener("click", open);
    trigger.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

function updateScrollState() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  ui.progress.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
  ui.header.classList.toggle("visible", window.scrollY > Math.min(520, window.innerHeight * .62));

  let activeId = "home";
  for (const section of document.querySelectorAll("main section[id]")) {
    if (section.getBoundingClientRect().top <= 180) activeId = section.id;
  }
  const navMap = {
    home: "home",
    "first-look": "campus-life",
    arrival: "arrival",
    report: "arrival",
    "campus-life": "campus-life",
    checklist: "checklist",
    handbook: "checklist",
    benefits: "benefits"
  };
  const activeTarget = navMap[activeId] || activeId;
  document.querySelectorAll(".bottom-nav a").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeTarget}`);
  });
}

renderChecklist();
buildToc();
setupLightbox();
refreshIcons();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

new Swiper(".hero-swiper", {
  loop: true,
  speed: reduceMotion ? 0 : 850,
  effect: "fade",
  autoplay: reduceMotion ? false : { delay: 4800, disableOnInteraction: false },
  navigation: { nextEl: ".hero-next", prevEl: ".hero-prev" },
  pagination: { el: ".hero-pagination", clickable: true }
});

new Swiper(".scene-swiper", {
  slidesPerView: "auto",
  spaceBetween: 14,
  freeMode: true,
  grabCursor: true,
  scrollbar: { el: ".scene-scrollbar", draggable: true }
});

new Swiper(".learning-swiper", {
  slidesPerView: "auto",
  spaceBetween: 14,
  freeMode: true,
  grabCursor: true,
  scrollbar: { el: ".learning-scrollbar", draggable: true }
});

ui.checklist.addEventListener("change", event => {
  const input = event.target.closest("input[data-check-id]");
  if (!input) return;
  if (input.checked) savedChecks.add(input.dataset.checkId);
  else savedChecks.delete(input.dataset.checkId);
  localStorage.setItem(storageKey, JSON.stringify([...savedChecks]));
  updateChecklist();
});

document.querySelector("#resetChecklist").addEventListener("click", () => {
  savedChecks.clear();
  localStorage.removeItem(storageKey);
  renderChecklist();
  showToast("清单已清空");
});

document.querySelector("#copyAddress").addEventListener("click", async () => {
  const address = document.querySelector("#schoolAddress").textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    showToast("学校地址已复制");
  } catch {
    showToast("复制失败，请长按地址复制");
  }
});

document.querySelector("#openMenuTop").addEventListener("click", () => openDialog(ui.menu));

ui.toc.addEventListener("click", event => {
  if (event.target.closest("a")) closeDialog(ui.menu);
});

document.querySelectorAll("[data-close-dialog]").forEach(button => {
  button.addEventListener("click", () => closeDialog(button.closest("dialog")));
});

document.querySelectorAll("dialog").forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog(dialog);
  });
  dialog.addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
  });
});

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState);
window.addEventListener("load", () => {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
});
updateScrollState();

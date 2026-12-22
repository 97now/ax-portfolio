const projectDetailMarkup = `
<header class="detail-hero">
  <div class="container">
    <a class="back-link" href="./index.html#projects"><span aria-hidden="true">←</span> 프로젝트 목록</a>
    <div class="project-meta detail-meta">
      <p class="project-category" data-field="category"></p>
      <span class="project-status" data-field="status" hidden></span>
    </div>
    <h1 id="project-detail-title" data-field="title"></h1>
    <p class="detail-summary" data-field="summary"></p>
    <p class="detail-role"><strong>수행 역할</strong> <span data-field="role"></span></p>
  </div>
</header>
<div class="container detail-content">
  <section class="video-row demo-section" aria-labelledby="demo-title" data-demo-section hidden>
    <div class="video-copy">
      <h2 id="demo-title">프로젝트 시연 영상</h2>
      <p data-video-description></p>
    </div>
    <div class="video-frame" data-video-frame></div>
  </section>

  <div class="problem-solution">
    <section aria-labelledby="problem-title"><h2 id="problem-title">문제점</h2><p data-field="problem"></p></section>
    <section aria-labelledby="solution-title"><h2 id="solution-title">개선 방안</h2><p data-field="solution"></p></section>
  </div>

  <section class="detail-section" aria-labelledby="process-title">
    <h2 id="process-title">업무 흐름과 구현 프로세스</h2>
    <ol class="detail-flow" data-process></ol>
  </section>

  <section class="detail-section" aria-labelledby="architecture-title">
    <h2 id="architecture-title">시스템 아키텍처</h2>
    <ol class="detail-flow architecture-flow" data-architecture></ol>
  </section>

  <section class="detail-section" aria-labelledby="implementation-title" data-implementation hidden>
    <h2 id="implementation-title">기술 구현 상세</h2>
    <ul class="implementation-list" role="list"></ul>
  </section>

  <section class="detail-section" aria-labelledby="question-examples-title" data-question-examples hidden>
    <h2 id="question-examples-title">면접 질문 예시</h2>
    <ul class="question-examples"></ul>
  </section>

  <section class="detail-section" aria-labelledby="results-title">
    <h2 id="results-title">수행 역할 및 성과</h2>
    <p data-field="contribution"></p>
    <h3>구현 결과</h3>
    <dl class="results-list" data-results></dl>
    <div data-next-step hidden><h3>실제 도입 시 확장 방안</h3><p data-field="nextStep"></p></div>
  </section>

</div>
`;

function renderProjectCards(grid, openProject) {
  const template = document.querySelector("#project-card");

  for (const project of projects) {
    const card = template.content.cloneNode(true);
    card.querySelector(".project-category").textContent = project.category;
    const status = card.querySelector(".project-status");
    status.textContent = project.status ?? "";
    status.hidden = !project.status;
    card.querySelector("h3").textContent = project.title;
    card.querySelector(".card-summary").textContent = project.summary;

    const flow = card.querySelector(".card-flow");
    for (const label of project.preview) {
      const step = document.createElement("li");
      step.textContent = label;
      flow.append(step);
    }

    const link = card.querySelector(".card-link");
    link.href = `./project.html?id=${encodeURIComponent(project.id)}`;
    link.setAttribute("aria-label", `${project.title} 상세 보기`);
    if (openProject) {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0
          || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        openProject(link, project);
      });
    }
    const videoLink = card.querySelector("[data-card-video]");
    if (drivePreviewUrl(project.driveVideoUrl)) {
      videoLink.href = `#video-${project.id}`;
      videoLink.setAttribute("aria-label", `${project.title} 시연 영상으로 이동`);
      videoLink.hidden = false;
    }

    if (project.featured) {
      card.querySelector(".project-card").classList.add("featured");
      card.querySelector(".featured-label").hidden = false;
      grid.prepend(card);
    } else {
      grid.append(card);
    }
  }
}

function renderDemoVideos(list) {
  const template = document.querySelector("#video-row");

  for (const project of projects) {
    const preview = drivePreviewUrl(project.driveVideoUrl);
    if (!preview) continue;

    const row = template.content.firstElementChild.cloneNode(true);
    row.id = `video-${project.id}`;
    row.querySelector("[data-video-title]").textContent = project.videoTitle ?? project.title;
    renderVideoPlayer(row, project, preview);
    list.append(row);
  }
}

function renderFlow(list, steps) {
  for (const [title, description] of steps) {
    const step = document.createElement("li");
    const heading = document.createElement("strong");
    const note = document.createElement("span");
    heading.textContent = title;
    note.textContent = description;
    step.append(heading, note);
    list.append(step);
  }
}

function renderProjectDetail(detail, project) {
  detail.innerHTML = projectDetailMarkup;
  for (const field of detail.querySelectorAll("[data-field]")) {
    field.textContent = project[field.dataset.field] ?? "";
  }
  detail.querySelector(".project-status").hidden = !project.status;

  renderFlow(detail.querySelector("[data-process]"), project.process);
  renderFlow(detail.querySelector("[data-architecture]"), project.architecture);

  if (project.implementation?.length) {
    const implementation = detail.querySelector("[data-implementation]");
    renderFlow(implementation.querySelector("ul"), project.implementation);
    implementation.hidden = false;
  }

  if (project.questionExamples?.length) {
    const examples = detail.querySelector("[data-question-examples]");
    const list = examples.querySelector("ul");
    for (const question of project.questionExamples) {
      const item = document.createElement("li");
      item.textContent = question;
      list.append(item);
    }
    examples.hidden = false;
  }
  detail.querySelector("[data-next-step]").hidden = !project.nextStep;

  const results = detail.querySelector("[data-results]");
  for (const [label, description] of project.results) {
    const term = document.createElement("dt");
    const definition = document.createElement("dd");
    term.textContent = label;
    definition.textContent = description;
    results.append(term, definition);
  }

  const preview = drivePreviewUrl(project.driveVideoUrl);
  if (preview) {
    const demo = detail.querySelector("[data-demo-section]");
    renderVideoPlayer(demo, project, preview);
    demo.hidden = false;
  }
  detail.hidden = false;
}

function renderVideoPlayer(section, project, preview) {
  const title = project.videoTitle ?? project.title;
  section.querySelector("[data-video-description]").textContent = project.videoDescription ?? project.summary;

  const frame = document.createElement("iframe");
  frame.title = `${title} 영상 플레이어`;
  frame.loading = "lazy";
  frame.allow = "autoplay; fullscreen";
  frame.allowFullscreen = true;
  frame.src = preview.href;
  section.querySelector("[data-video-frame]").append(frame);
}

function drivePreviewUrl(shareUrl) {
  let url;
  try {
    url = new URL(shareUrl);
  } catch {
    return null;
  }

  if (url.origin !== "https://drive.google.com") return null;

  const pathId = url.pathname.match(/^\/file\/d\/([\w-]+)(?:\/|$)/)?.[1];
  const fileId = pathId ?? (url.pathname === "/open" ? url.searchParams.get("id") : "");
  if (!fileId || !/^[\w-]+$/.test(fileId)) return null;

  const preview = new URL(`https://drive.google.com/file/d/${fileId}/preview`);
  const resourceKey = url.searchParams.get("resourcekey");
  if (resourceKey) preview.searchParams.set("resourcekey", resourceKey);
  return preview;
}

function closeOnBackdropClick(event) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;

  const bounds = dialog.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) dialog.close();
}

function setupProjectDialog(dialog) {
  const body = dialog.querySelector(".project-dialog-body");
  const detail = dialog.querySelector("[data-dialog-detail]");
  let activeTrigger;

  dialog.addEventListener("click", closeOnBackdropClick);
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    detail.replaceChildren();
    activeTrigger?.focus({ preventScroll: true });
    activeTrigger = null;
  });

  return (trigger, project) => {
    renderProjectDetail(detail, project);
    activeTrigger = trigger;
    dialog.showModal();
    body.scrollTop = 0;
  };
}

function setupPosterDialog(dialog) {
  const heading = dialog.querySelector("h2");
  const content = dialog.querySelector(".drive-content");
  const original = dialog.querySelector("[data-drive-original]");
  let activeTrigger;

  dialog.addEventListener("click", closeOnBackdropClick);

  dialog.addEventListener("close", () => {
    content.replaceChildren();
    activeTrigger?.focus();
    activeTrigger = null;
  });

  return (trigger, title, preview) => {
    activeTrigger = trigger;
    heading.textContent = title;
    const frame = document.createElement("iframe");
    frame.title = `${title} 포스터 미리보기`;
    frame.src = preview.href;
    original.href = trigger.href;
    content.replaceChildren(frame);
    dialog.showModal();
  };
}

function setupPosterPreviews(dialog) {
  const openPoster = setupPosterDialog(dialog);
  for (const link of document.querySelectorAll("[data-poster-preview]")) {
    const preview = drivePreviewUrl(link.href);
    if (!preview) continue;

    const heading = document.getElementById(link.dataset.posterHeading);
    const title = heading?.textContent ?? link.textContent.trim();
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPoster(link, title, preview);
    });
  }
}

const projectGrid = document.querySelector("[data-project-grid]");
const projectDetail = document.querySelector("[data-project-detail]");
const projectDialog = document.querySelector("[data-project-dialog]");
const videoList = document.querySelector("[data-video-list]");
const posterDialog = document.querySelector("[data-poster-dialog]");
if (projectGrid) {
  const openProject = typeof projectDialog?.showModal === "function"
    ? setupProjectDialog(projectDialog) : null;
  renderProjectCards(projectGrid, openProject);
}
if (projectDetail) {
  const projectId = new URLSearchParams(location.search).get("id");
  const project = projects.find(({ id }) => id === projectId);
  if (project) {
    document.title = `${project.title} | 김현재 AX 포트폴리오`;
    renderProjectDetail(projectDetail, project);
  } else {
    document.querySelector("[data-project-missing]").hidden = false;
  }
}
if (videoList) renderDemoVideos(videoList);
if (posterDialog) setupPosterPreviews(posterDialog);

const linkedDetails = document.getElementById(location.hash.slice(1));
if (linkedDetails instanceof HTMLDetailsElement) linkedDetails.open = true;

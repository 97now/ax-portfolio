function renderProjectCards(grid, openVideo) {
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
    const video = card.querySelector("[data-card-video]");
    video.hidden = !bindProjectVideo(video, project, openVideo);

    if (project.featured) {
      card.querySelector(".project-card").classList.add("featured");
      card.querySelector(".featured-label").hidden = false;
      grid.prepend(card);
    } else {
      grid.append(card);
    }
  }
}

function renderDemoVideos(list, openVideo) {
  const template = document.querySelector("#video-card");

  for (const project of projects) {
    const card = template.content.cloneNode(true);
    const trigger = card.querySelector("button");
    if (!bindProjectVideo(trigger, project, openVideo)) continue;

    card.querySelector(".video-name").textContent = project.videoTitle ?? project.title;
    list.append(card);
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

function renderProjectDetail(detail, openVideo) {
  const projectId = new URLSearchParams(window.location.search).get("id");
  const project = projects.find(({ id }) => id === projectId);

  if (!project) {
    document.querySelector("[data-project-missing]").hidden = false;
    return;
  }

  document.title = `${project.title} | 김현재 AX 포트폴리오`;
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

  const demo = detail.querySelector("[data-demo-section]");
  demo.hidden = !bindProjectVideo(demo.querySelector("[data-open-video]"), project, openVideo);
  detail.hidden = false;
}

function bindProjectVideo(trigger, project, openVideo) {
  const preview = drivePreviewUrl(project.driveVideoUrl);
  if (!preview) return false;

  const title = project.videoTitle ?? project.title;
  trigger.setAttribute("aria-label", `${title} 재생`);
  trigger.addEventListener("click", () => openVideo(trigger, title, preview));
  return true;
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

function setupDriveDialog(dialog) {
  const heading = dialog.querySelector("h2");
  const content = dialog.querySelector(".drive-content");
  const original = dialog.querySelector("[data-drive-original]");
  let activeTrigger;

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;

    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });

  dialog.addEventListener("close", () => {
    content.replaceChildren();
    activeTrigger?.focus();
    activeTrigger = null;
  });

  return (trigger, title, preview) => {
    activeTrigger = trigger;
    heading.textContent = title;
    const frame = document.createElement("iframe");
    frame.title = original ? `${title} 포스터 미리보기` : `${title} 재생`;
    frame.src = preview.href;
    if (original) {
      original.href = trigger.href;
    } else {
      frame.allow = "autoplay; fullscreen";
      frame.allowFullscreen = true;
    }
    content.replaceChildren(frame);
    dialog.showModal();
  };
}

function setupPosterPreviews(dialog) {
  const openPoster = setupDriveDialog(dialog);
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

const openVideo = setupDriveDialog(document.querySelector("[data-video-dialog]"));
const projectGrid = document.querySelector("[data-project-grid]");
const projectDetail = document.querySelector("[data-project-detail]");
const videoList = document.querySelector("[data-video-list]");
const posterDialog = document.querySelector("[data-poster-dialog]");
if (projectGrid) renderProjectCards(projectGrid, openVideo);
if (projectDetail) renderProjectDetail(projectDetail, openVideo);
if (videoList) renderDemoVideos(videoList, openVideo);
if (posterDialog) setupPosterPreviews(posterDialog);

const linkedDetails = document.getElementById(location.hash.slice(1));
if (linkedDetails instanceof HTMLDetailsElement) linkedDetails.open = true;

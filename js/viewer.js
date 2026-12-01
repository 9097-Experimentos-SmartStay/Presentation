(() => {
  const dialog = document.querySelector("#viewer");
  const frame = dialog.querySelector(".viewport");
  const photo = frame.querySelector("img");
  const action = (name) => dialog.querySelector('[data-action="' + name + '"]');
  let trigger, preview, fit, limit, scale, drag;

  function resize(next, x = frame.clientWidth / 2, y = frame.clientHeight / 2) {
    const before = photo.getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    const u = (box.left + x - before.left) / before.width;
    const v = (box.top + y - before.top) / before.height;
    scale = Math.max(fit, Math.min(limit, next));
    photo.style.width = photo.naturalWidth * scale + "px";
    const after = photo.getBoundingClientRect();
    frame.scrollLeft += after.left + u * after.width - box.left - x;
    frame.scrollTop += after.top + v * after.height - box.top - y;
    action("out").disabled = scale <= fit;
    action("in").disabled = scale >= limit;
  }

  function reset() {
    if (!dialog.open || !photo.naturalWidth) return;
    limit = /\.svg(?:$|[?#])/i.test(photo.src)
      ? 8
      : 1 / window.devicePixelRatio;
    fit = Math.min(
      limit,
      frame.clientWidth / photo.naturalWidth,
      frame.clientHeight / photo.naturalHeight,
    );
    resize(fit);
  }

  document.querySelectorAll(".slides img").forEach((img) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "enlarge";
    button.setAttribute("aria-label", "Ampliar imagen · " + img.alt);
    img.replaceWith(button);
    button.append(img);
    button.onclick = () => {
      trigger = button;
      preview = img.currentSrc || img.src;
      dialog.querySelector("strong").textContent = img.alt;
      photo.alt = img.alt;
      dialog.showModal();
      photo.src = img.dataset.original || preview;
    };
  });
  photo.onload = reset;
  photo.onerror = () => {
    if (photo.src !== preview) photo.src = preview;
    else
      dialog.querySelector("strong").textContent =
        "Imagen no disponible · " + photo.alt;
  };
  new ResizeObserver(reset).observe(frame);
  action("in").onclick = () => resize(scale * 1.5);
  action("out").onclick = () => resize(scale / 1.5);
  action("fit").onclick = reset;
  action("close").onclick = () => dialog.close();
  dialog.onclose = () => {
    drag = null;
    trigger.focus({ preventScroll: true });
  };
  dialog.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Tab") {
      const controls = dialog.querySelectorAll("button:not(:disabled)");
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  frame.onwheel = (event) => {
    event.preventDefault();
    const box = frame.getBoundingClientRect();
    resize(
      scale * (event.deltaY < 0 ? 1.25 : 0.8),
      event.clientX - box.left,
      event.clientY - box.top,
    );
  };
  frame.onpointerdown = (event) => {
    if (event.button !== 0 || scale <= fit) return;
    frame.setPointerCapture(event.pointerId);
    drag = [event.clientX, event.clientY, frame.scrollLeft, frame.scrollTop];
  };
  frame.onpointermove = (event) => {
    if (drag)
      frame.scrollTo(
        drag[2] + drag[0] - event.clientX,
        drag[3] + drag[1] - event.clientY,
      );
  };
  frame.onlostpointercapture = () => {
    drag = null;
  };
})();

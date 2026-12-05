for (const timeline of document.querySelectorAll("[data-job-timeline]")) {
  const tabs = [...timeline.querySelectorAll(".timeline-controls button")];
  const panels = [...timeline.querySelectorAll(".timeline-panel")];
  const status = timeline.querySelector("[data-job-stage-status]");
  let current = 0;

  function select(index, announce = true) {
    current = index;
    for (const [i, tab] of tabs.entries()) {
      tab.setAttribute("aria-pressed", String(i === index));
      panels[i].hidden = i !== index;
    }
    if (announce) status.textContent = panels[index].querySelector("h3").textContent;
  }

  timeline.classList.add("is-enhanced");
  select(0, false);
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", event => {
      const byKey = { ArrowRight: (current + 1) % tabs.length, ArrowLeft: (current - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(byKey, event.key)) return;
      event.preventDefault();
      select(byKey[event.key]);
      tabs[current].focus();
    });
  }
}

for (const intake of document.querySelectorAll("[data-design-intake]")) {
  const stage = intake.querySelector("[data-design-stage]");
  const action = intake.querySelector("[data-request]");
  function update() {
    const files = [...intake.querySelectorAll("input:checked")].map(input => input.value);
    const available = files.length ? "Материалы — " + files.join(", ") + "." : "Чертежи уточним при первом разговоре.";
    action.dataset.requestNote = "Стадия — " + stage.value + ".\n" + available;
  }
  intake.addEventListener("change", update);
  update();
}

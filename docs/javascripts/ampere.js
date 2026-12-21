/* Add comparison controls only on the independent SM86 page. */
(() => {
  function mount() {
    const panel = document.getElementById("ampere-compare");
    if (!panel || panel.dataset.ready) return;
    let sibling = panel.nextElementSibling;
    while (sibling && !sibling.matches("h2, h3, table") && !sibling.querySelector("table")) sibling = sibling.nextElementSibling;
    const table = sibling?.matches("table") ? sibling : sibling?.querySelector("table");
    if (!table || table.querySelectorAll("thead th").length !== 11) return;
    panel.dataset.ready = "1";
    const body = table.querySelector("tbody");
    const records = Array.from(body.querySelectorAll("tr"), row => ({row, values: Array.from(row.querySelectorAll("td"), td => td.textContent.trim())}));
    function element(tag, text, holder) {
      const node = document.createElement(tag);
      node.textContent = text;
      holder.appendChild(node);
      return node;
    }
    const controls = element("div", "", panel);
    const filter = element("input", "", controls);
    filter.type = "search";
    filter.placeholder = "Find a run";
    filter.setAttribute("aria-label", "Find a run by name");
    const sort = element("select", "", controls);
    sort.setAttribute("aria-label", "Order by metric");
    const labels = [[2, "Time · seconds"], [3, "First token · ms"], [4, "Input · tok/s"], [5, "Decode · tok/s"], [6, "Energy · J"], [7, "Efficiency · tok/J"], [8, "VRAM · MiB"], [9, "RAM · MiB"]];
    for (const [k, label] of labels) element("option", label, sort).value = String(k);
    const check = element("input", "", controls);
    check.type = "checkbox";
    check.id = "ampere-exact";
    element("label", "Only 3/3", controls).htmlFor = check.id;
    const count = element("span", "", controls);
    count.setAttribute("role", "status");
    const chart = element("ol", "", panel);
    const num = (r, k) => Number(r.values[k]);
    function update() {
      const k = Number(sort.value || 2);
      const descending = [4, 5, 7].includes(k);
      const visible = records.filter(r => {
        r.row.hidden = (check.checked && r.values[1] !== "3") || !r.values[0].toLowerCase().includes(filter.value.toLowerCase().trim());
        return !r.row.hidden;
      });
      visible.sort((a,b) => {
        const d = num(a,k), e = num(b,k);
        if (!Number.isFinite(d)) return Number.isFinite(e) ? 1 : 0;
        if (!Number.isFinite(e)) return -1;
        return (d - e) * (descending ? -1 : 1);
      });
      for (const r of visible) body.appendChild(r.row);
      count.textContent = visible.length + " of " + records.length;
      chart.replaceChildren();
      const top = visible.filter(r => r.values[1] === "3" && Number.isFinite(num(r,k))).slice(0,6);
      if (!top.length) return;
      const scale = Math.max(...top.map(r => num(r,k)), 0.001);
      chart.setAttribute("aria-label", "Best six complete screens by " + labels.find(entry => entry[0] === k)[1]);
      for (const r of top) {
        const li = element("li", "", chart);
        element("span", r.values[0], li);
        const bar = element("i", "", li);
        bar.style.width = (num(r,k) * 100 / scale) + "%";
        element("strong", r.values[k], li);
      }
    }
    controls.addEventListener("input", update);
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  if (typeof document$ !== "undefined") document$.subscribe(mount);
})();

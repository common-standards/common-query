import { matches, matchesFilters } from "../lib/catalog/search";

class CardCatalog extends HTMLElement {
  connectedCallback() {
    const controls = this.querySelector<HTMLElement>(".controls")!;
    const search = controls.querySelector<HTMLInputElement>(
      'input[type="search"]',
    )!;
    const filters = Array.from(controls.querySelectorAll("select"));
    const status = this.querySelector<HTMLElement>('[role="status"]')!;
    const entries = Array.from(
      this.querySelectorAll<HTMLElement>("[data-catalog-entry]"),
      (element) => ({
        element,
        text: element.dataset.search!,
        values: JSON.parse(element.dataset.filters!) as Record<
          string,
          string[]
        >,
      }),
    );

    const update = () => {
      const selected = Object.fromEntries(
        filters.map(({ name, value }) => [name, value]),
      );
      let count = 0;
      for (const { element, text, values } of entries) {
        element.hidden =
          !matches(text, search.value) || !matchesFilters(values, selected);
        if (!element.hidden) count++;
      }
      status.textContent =
        count === 0
          ? "No matches. Try a different search or clear the filters."
          : `${count} ${count === 1 ? "result" : "results"}`;
    };

    controls.oninput = update;
    controls.hidden = false;
    update();
  }
}

customElements.define("cq-card-catalog", CardCatalog);

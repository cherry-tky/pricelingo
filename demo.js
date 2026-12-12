"use strict";

(() => {
  const demo = document.querySelector("#demo");
  const choices = [...demo.querySelectorAll("[data-shop]")];
  const currency = demo.querySelector("#demo-currency");
  const pin = demo.querySelector("#demo-pin");
  const delivery = demo.querySelector("#demo-delivery");
  const list = demo.querySelector("#demo-list");
  const pinned = new Set();
  const offers = { ro: { label: "Romanian shop", ron: 499 }, eu: { label: "Euro shop", ron: 525 } };
  let selected = "ro";

  function money(ron) {
    const value = currency.value === "EUR" ? ron / 5 : ron;
    return new Intl.NumberFormat(undefined, { style: "currency", currency: currency.value,
      minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }

  function total(shop) {
    return offers[shop].ron + (shop === "ro" && delivery.checked ? 40 : 0);
  }

  function render() {
    for (const choice of choices) choice.setAttribute("aria-pressed", String(choice.dataset.shop === selected));
    demo.querySelector("#demo-result").textContent = money(offers[selected].ron);
    pin.textContent = pinned.has(selected) ? "Unpin price" : "Pin price";
    demo.querySelector("#demo-pins").hidden = pinned.size === 0;
    demo.querySelector("#delivery-option").hidden = !pinned.has("ro");
    const items = [...pinned].map(shop => {
      const item = document.createElement("li");
      item.textContent = offers[shop].label + " · " + money(total(shop));
      return item;
    });
    list.replaceChildren(...items);
    const difference = total("ro") - total("eu");
    demo.querySelector("#demo-difference").textContent = pinned.size === 2
      ? offers[difference < 0 ? "ro" : "eu"].label + " is " + money(Math.abs(difference)) + " cheaper."
      : pinned.size ? "Pin the other offer to see the difference." : "";
  }

  function choose(choice) {
    selected = choice.dataset.shop;
    render();
  }
  for (const choice of choices) choice.addEventListener("click", () => choose(choice));
  document.addEventListener("selectionchange", () => {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) return;
    const choice = choices.find(button => button.contains(selection.anchorNode) && button.contains(selection.focusNode));
    if (choice && selected !== choice.dataset.shop && /\d/.test(selection.toString())) choose(choice);
  });
  pin.addEventListener("click", () => {
    if (pinned.has(selected)) {
      pinned.delete(selected);
      if (selected === "ro") delivery.checked = false;
    } else {
      pinned.add(selected);
    }
    render();
  });
  currency.addEventListener("change", render);
  delivery.addEventListener("change", render);
  render();
})();

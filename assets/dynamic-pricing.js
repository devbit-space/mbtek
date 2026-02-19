/** Dynamic pricing for Schematic + Heat Loss (no Plus, no app)
 *  - Live total updates on product page
 *  - Adds $1.00 + $0.01 helper variants
 *  - Opens mini-cart after add
 *  - Auto-updates title price to match calculated total
 */

/* ---------- CONFIG: replace with your helper variant IDs ---------- */
const DOLLAR_VARIANT_ID = 46139636875441; // $1.00 variant
const CENT_VARIANT_ID = 46139636908209; // $0.01 variant

const MIN_SQFT = 1;
const MAX_SQFT = 200000;

/* ------------------------- Utilities ------------------------- */
function money(n) {
  return `$${(Math.round(Number(n) * 100) / 100).toFixed(2)}`;
}
function getSqft(input) {
  if (!input) return 0;
  if (!isNaN(input.valueAsNumber)) return input.valueAsNumber || 0;
  const raw = (input.value || input.placeholder || "")
    .toString()
    .replace(/,/g, "")
    .trim();
  const v = parseInt(raw, 10);
  return isNaN(v) ? 0 : v;
}
function calcFromSqft(sqft) {
  const rate = sqft < 7000 ? 0.05 : 0.03;
  return { rate, total: sqft * rate };
}
function splitAmount(amount) {
  const cents = Math.round(Number(amount) * 100);
  return { dollars: Math.floor(cents / 100), cents: cents % 100 };
}
function chunkQty(qty, size = 9000) {
  const out = [];
  for (let r = qty; r > 0; ) {
    const use = Math.min(r, size);
    out.push(use);
    r -= use;
  }
  return out;
}
function uuid6() {
  return (Math.random() + 1).toString(36).slice(2, 8);
}

/* ------------------------- Main init ------------------------- */
function initDynamicPricing() {
  const root = document.getElementById("calc-pricing-root");
  if (!root) return false; // UI not on this product

  // prevent double-binding
  if (root.dataset.dpBound === "1") return true;
  root.dataset.dpBound = "1";

  const sqftInput = document.getElementById("calc-sqft");
  const totalEl = document.getElementById("calc-total");
  const breakdownEl = document.getElementById("calc-breakdown");
  const rateHidden = document.getElementById("calc-rate");
  const totalHidden = document.getElementById("calc-total-hidden");
  const groupHidden = document.getElementById("calc-group");

  // Try to find the title price element (green price below the title)
  const titlePriceEl = document.querySelector(
    ".js_pr_price .money, .js_pr_price, .product__price .money, .product__price, .price .money, .product-price .money, [data-product-price]"
  );

  // Get active currency for proper formatting
  const activeCurrency =
    (window.Shopify && Shopify.currency && Shopify.currency.active) || "USD";

  // Apply green styling to the title price element if found
  if (titlePriceEl) {
    titlePriceEl.style.color = "#28a745"; // Bootstrap green, or use '#00a651' for a different green
    titlePriceEl.style.fontWeight = "600"; // Make it slightly bolder for better visibility

    // Prevent hover color changes by adding CSS rules
    titlePriceEl.style.setProperty("color", "#28a745", "important");
    titlePriceEl.style.setProperty("--hover-color", "#28a745");

    // Add CSS to override any theme hover styles
    const style = document.createElement("style");
    style.textContent = `
      #${titlePriceEl.id || "title-price"}:hover,
      .${titlePriceEl.className?.split(" ").join(".")}:hover {
        color: #28a745 !important;
      }
    `;
    document.head.appendChild(style);
  }

  const form =
    document.querySelector("#product-form") ||
    document.querySelector('form[action="/cart/add"]');
  const addBtn = form?.querySelector(
    '[type="submit"], button[name="add"], .single_add_to_cart_button'
  );

  if (!form || !sqftInput || !totalEl) return false;

  /* ---------- render the live total ---------- */
  let lastVal = null,
    pollId = null;
  function render() {
    const sqft = getSqft(sqftInput);
    if (sqft === lastVal) return; // cheap guard
    lastVal = sqft;

    if (!sqft || sqft < MIN_SQFT || sqft > MAX_SQFT) {
      totalEl.textContent = "$0.00";
      if (breakdownEl) breakdownEl.textContent = "";
      if (rateHidden) rateHidden.value = "";
      if (totalHidden) totalHidden.value = "";
      // Update title price to $0.00 when invalid
      if (titlePriceEl) titlePriceEl.textContent = `$0.00 ${activeCurrency}`;
      return;
    }
    const { rate, total } = calcFromSqft(sqft);
    totalEl.textContent = money(total);
    if (breakdownEl)
      breakdownEl.textContent = ` (${sqft.toLocaleString()} ft² × ${money(
        rate
      )}/ft²)`;
    if (rateHidden)
      rateHidden.value =
        sqft < 7000 ? "$0.05/ft² (under 7000)" : "$0.03/ft² (≥ 7000)";
    if (totalHidden) totalHidden.value = money(total);

    // Update title price to match calculated total
    if (titlePriceEl)
      titlePriceEl.textContent = `${money(total)} ${activeCurrency}`;
  }

  // robust listeners (covers themes that re-render the form)
  ["input", "change", "keyup", "blur"].forEach((ev) => {
    document.addEventListener(
      ev,
      (e) => {
        if (e.target && e.target.id === "calc-sqft") render();
      },
      true
    );
  });
  // small poll while focused (handles some masked inputs)
  sqftInput.addEventListener("focus", () => {
    pollId = setInterval(render, 150);
  });
  sqftInput.addEventListener("blur", () => {
    clearInterval(pollId);
    pollId = null;
  });
  render(); // initial

  /* ---------- add-to-cart with mini-cart open ---------- */
  async function addCalculatedItems(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const sqft = getSqft(sqftInput);
    if (!sqft || sqft < MIN_SQFT || sqft > MAX_SQFT) {
      alert("Please enter a valid square footage.");
      return;
    }

    const { total } = calcFromSqft(sqft);
    const { dollars, cents } = splitAmount(total);
    if (!dollars && !cents) {
      alert("Calculated total is $0.00");
      return;
    }

    const group = uuid6();
    if (groupHidden) groupHidden.value = group;

    const sharedProps = {
      Service: "Schematic Drawing + Heat Loss Calculation",
      "Square Footage (ft²)": sqft,
      "Rate Applied":
        sqft < 7000 ? "$0.05/ft² (under 7000)" : "$0.03/ft² (≥ 7000)",
      "Calculated Total": money(total),
      _group: group,
    };

    const items = [];
    if (dollars > 0)
      for (const q of chunkQty(dollars))
        items.push({
          id: DOLLAR_VARIANT_ID,
          quantity: q,
          properties: { ...sharedProps },
        });
    if (cents > 0)
      items.push({
        id: CENT_VARIANT_ID,
        quantity: cents,
        properties: { ...sharedProps },
      });

    const original = addBtn ? addBtn.innerHTML : null;
    if (addBtn) {
      addBtn.disabled = true;
      addBtn.innerHTML = "Adding…";
    }

    try {
      const res = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error("Add to cart failed");

      // Open mini-cart (several fallbacks, works on Kalles/The4 and many forks)
      if (window.T4STheme?.Cart?.open) {
        window.T4STheme.Cart.open();
      } else if (window.Shopify?.theme?.ajaxCart?.open) {
        window.Shopify.theme.ajaxCart.open();
      } else {
        const opener =
          document.querySelector("[data-open-cart]") ||
          document.querySelector('[data-open-action="open-cart"]') ||
          document.querySelector(
            'a[href="#nt_cart_canvas"], button[href="#nt_cart_canvas"]'
          ) ||
          document.querySelector(".js_cart_canvas, .t4s-mini_cart__button");
        if (opener) opener.click();
        else window.location.href = "/cart";
      }
    } catch (err) {
      console.error(err);
      alert("Sorry, something went wrong adding the calculated item.");
    } finally {
      if (addBtn && original !== null) {
        addBtn.disabled = false;
        addBtn.innerHTML = original;
      }
    }
  }

  // Intercept both submit and the button click (covers AJAX themes)
  form.addEventListener("submit", addCalculatedItems, true);
  if (addBtn) addBtn.addEventListener("click", addCalculatedItems, true);

  return true;
}

/* ------------------------- Bootstrapping ------------------------- */
function boot() {
  initDynamicPricing();

  // Re-bind if sections reload or DOM is re-rendered
  document.addEventListener("shopify:section:load", initDynamicPricing);
  document.addEventListener("shopify:section:reorder", initDynamicPricing);

  // Observe DOM changes (some themes replace the form after load)
  const obs = new MutationObserver(() => initDynamicPricing());
  obs.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

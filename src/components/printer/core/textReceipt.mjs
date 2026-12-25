/**
 * Shared pure-text receipt & test-print builder used by both
 * Bluetooth raster printers (SC03h-9DA9) and USB ESC/POS printers.
 */

export function sanitizeText(value) {
  return String(value ?? "")
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getLineWidthChars(paperWidthMm) {
  return Number(paperWidthMm) === 80 ? 42 : 32;
}

export function padPair(left, right, width = 32) {
  const l = sanitizeText(left);
  const r = sanitizeText(right);
  if (!r) return wrapText(l, width);
  const minGap = 1;
  if (l.length + minGap + r.length <= width) {
    return [l + " ".repeat(width - l.length - r.length) + r];
  }
  // Keep label + start of value together when tight, otherwise wrap value neatly.
  const maxRight = Math.max(8, width - l.length - minGap);
  if (r.length <= maxRight) {
    return [l + " ".repeat(width - l.length - r.length) + r];
  }
  return [l, ...wrapText(r, width).map((line) => line.padStart(width))];
}

export function wrapText(text, width = 32, indent = 0) {
  const clean = sanitizeText(text);
  if (!clean) return [];
  const pad = " ".repeat(indent);
  const maxLen = Math.max(8, width - indent);
  const words = clean.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      if (word.length <= maxLen) {
        current = word;
      } else {
        for (let i = 0; i < word.length; i += maxLen) {
          lines.push(pad + word.slice(i, i + maxLen));
        }
      }
    } else if (current.length + 1 + word.length <= maxLen) {
      current += " " + word;
    } else {
      lines.push(pad + current);
      if (word.length <= maxLen) {
        current = word;
      } else {
        current = "";
        for (let i = 0; i < word.length; i += maxLen) {
          lines.push(pad + word.slice(i, i + maxLen));
        }
      }
    }
  }
  if (current) lines.push(pad + current);
  return lines;
}

/**
 * Standard centered test print template required across all printers:
 *   dameospos
 *   <auto-detected printer name>
 *   Darkness: <level>
 *   Width: <mm>mm
 */
export function buildTestPrintLines({ printerName, darkness, paperWidthMm }) {
  const name = sanitizeText(printerName) || "Thermal Printer";
  const dark = sanitizeText(darkness) || "Default";
  const width = Number(paperWidthMm) === 80 ? 80 : 58;
  return [
    { text: "dameospos", align: "center", bold: true, scale: 1.35 },
    { text: name, align: "center", bold: true, scale: 1 },
    { text: `Darkness: ${dark}`, align: "center", bold: false, scale: 1 },
    { text: `Width: ${width}mm`, align: "center", bold: false, scale: 1 },
  ];
}

/**
 * Extracts crisp, aligned pure-text lines from a rendered KitchenReceipt or
 * PosReceipt DOM node so printers output clean monospace text instead of a
 * blurry HTML/SVG screenshot image.
 */
export function extractReceiptTextLines(element) {
  if (!element) return [];
  const paperWidthMm = Number(element.dataset?.paper) === 80 ? 80 : 58;
  const cols = getLineWidthChars(paperWidthMm);
  const divider = "-".repeat(cols);
  const lines = [];

  const pushDivider = () => {
    const prev = lines[lines.length - 1];
    if (prev && prev.text === divider) return;
    lines.push({ text: divider, align: "left", bold: false });
  };

  const isDashedDivider = (node) =>
    node.classList?.contains("border-t") && node.classList?.contains("border-dashed");

  const isPairRow = (node) =>
    (node.classList?.contains("grid") && node.children.length === 2) ||
    (node.classList?.contains("flex") &&
      node.classList?.contains("justify-between") &&
      node.children.length === 2);

  const walk = (container) => {
    for (const child of container.children) {
      const tag = child.localName;
      if (tag === "svg") continue;

      if (isDashedDivider(child)) {
        pushDivider();
        continue;
      }

      if (child.hasAttribute("data-receipt-row")) {
        const parts = Array.from(child.children).map((c) => sanitizeText(c.textContent));
        if (parts.length === 3) {
          // Kitchen row: #, ITEM, QTY
          const [num, name, qty] = parts;
          const prefix = num ? `${num} ` : "";
          const right = qty ? ` ${qty}` : "";
          const itemWidth = Math.max(8, cols - prefix.length - right.length);
          const wrapped = wrapText(name, itemWidth);
          wrapped.forEach((w, idx) => {
            if (idx === 0) {
              const left = prefix + w;
              lines.push({
                text: left + " ".repeat(Math.max(1, cols - left.length - right.trim().length)) + right.trim(),
                align: "left",
                bold: !num.includes("#"),
              });
            } else {
              lines.push({ text: " ".repeat(prefix.length) + w, align: "left", bold: true });
            }
          });
        } else if (parts.length === 4) {
          // Customer row: #, ITEM / SKU, QTY, PRICE
          const [num, itemBlock, qty, price] = parts;
          const p = sanitizeText(price);
          const q = sanitizeText(qty);
          const rightCol = `${q.padStart(3)} ${p.padStart(8)}`.slice(0, 14);
          const prefix = num ? `${num}. `.replace("..", ".") : "";
          const itemWidth = Math.max(8, cols - prefix.length - rightCol.length - 1);
          const itemLines = wrapText(itemBlock, itemWidth);
          itemLines.forEach((w, idx) => {
            if (idx === 0) {
              const left = prefix + w;
              lines.push({
                text: left + " ".repeat(Math.max(1, cols - left.length - rightCol.length)) + rightCol,
                align: "left",
                bold: false,
              });
            } else {
              lines.push({ text: " ".repeat(prefix.length) + w, align: "left", bold: false });
            }
          });
        }
        continue;
      }

      if (tag === "h3" || tag === "p") {
        const text = sanitizeText(child.textContent);
        if (!text) continue;
        const centered =
          child.closest(".text-center") !== null || child.classList?.contains("text-center");
        const bold =
          tag === "h3" ||
          child.classList?.contains("font-bold") ||
          child.classList?.contains("font-extrabold");
        const indented = /\bpl-/.test(child.className || "");
        const wrapped = wrapText(text, cols, indented ? 2 : 0);
        for (const w of wrapped) {
          lines.push({
            text: w,
            align: centered ? "center" : "left",
            bold,
          });
        }
        continue;
      }

      if (isPairRow(child)) {
        const left = sanitizeText(child.children[0].textContent);
        const right = sanitizeText(child.children[1].textContent);
        const isTotal =
          left.toLowerCase() === "total" ||
          child.classList?.contains("font-bold") ||
          child.classList?.contains("font-extrabold");
        for (const row of padPair(left, right, cols)) {
          lines.push({ text: row, align: "left", bold: isTotal });
        }
        continue;
      }

      // Leaf banner divs (e.g., "KITCHEN ORDER TICKET", "VALID TILL ...")
      if (child.children.length === 0) {
        const text = sanitizeText(child.textContent);
        if (!text) continue;
        const centered =
          child.closest(".text-center") !== null || child.classList?.contains("text-center");
        const bold =
          child.classList?.contains("font-bold") ||
          child.classList?.contains("font-extrabold") ||
          child.classList?.contains("bg-neutral-900");
        for (const w of wrapText(text, cols)) {
          lines.push({ text: w, align: centered ? "center" : "left", bold });
        }
        continue;
      }

      // Recurse into wrapper containers
      walk(child);
    }
  };

  walk(element);
  return lines;
}

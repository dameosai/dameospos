// Render only the selected receipt. The print copy is independent of the modal's
// scroll position, theme and viewport. No page stylesheets or assets are fetched.
const width = 384;
const typeface = "Arial, sans-serif";
const layout = [
  "display", "box-sizing", "width", "height", "margin", "padding",
  "grid-template-columns", "gap", "justify-content", "align-items",
  "text-align", "text-transform", "letter-spacing", "line-height",
  "font-size", "font-weight", "font-style", "vertical-align",
  "white-space", "flex-shrink", "min-width",
];

export function snapshotReceipt(element, kind) {
  if (!element || element.dataset.receipt !== kind || !["customer", "kitchen"].includes(kind))
    throw new Error("Receipt preview unavailable. Reopen the order and try again.");
  return element.cloneNode(true);
}

function receiptSvg(copy) {
  const holder = document.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText = "position:fixed;left:-10000px;top:0;width:320px;pointer-events:none";
  copy.style.cssText = "margin:0;padding:6px;border:0;width:100%;max-width:none";
  holder.append(copy);
  document.body.append(holder);
  try {
    const nodes = [copy, ...copy.querySelectorAll("*")];
    // Increase contrast before measuring so wrapping and height stay consistent.
    for (const node of nodes) {
      if (node.namespaceURI !== "http://www.w3.org/1999/xhtml") continue;
      if (node.hasAttribute("data-receipt-row")) {
        node.style.gridTemplateColumns = copy.dataset.receipt === "kitchen"
          ? "40px minmax(0,1fr) 40px" : "40px minmax(0,1fr) 31px 78px";
      }
      node.style.overflowWrap = "anywhere";
      node.style.fontFamily = typeface;
      node.style.fontStyle = "normal";
      node.style.fontWeight = "bold";
      if (node.classList.contains("truncate")) {
        node.style.whiteSpace = "normal";
        node.style.overflow = "visible";
      }
    }
    // Keep fine print at least 15 dots tall in the 384-dot output.
    const sizes = nodes.map(node => parseFloat(getComputedStyle(node).fontSize));
    nodes.forEach((node, i) => {
      if (sizes[i] < 12.5 && !node.closest("svg")) {
        node.style.fontSize = sizes[i] > 10 ? "14px" : "12.5px";
        node.style.lineHeight = "1.3";
      }
    });
    const height = Math.ceil(copy.getBoundingClientRect().height);
    const dots = Math.ceil(height * width / holder.offsetWidth);
    if (!height || dots > 12000) throw new Error("Receipt is empty or too long to print.");
    const styles = nodes.map(node => {
      if (node.closest("svg") && node.localName !== "svg") return "";
      const cs = getComputedStyle(node);
      const css = layout.map(key => key + ":" + cs.getPropertyValue(key)).join(";");
      const inverse = node.classList.contains("bg-neutral-900");
      const divider = cs.borderTopStyle === "dashed" ? "border-top:1px dashed black;" : "";
      return css + ";font-family:" + typeface + ";overflow-wrap:anywhere;fill:black;" + divider +
        (inverse ? "color:white;background:black;" : "color:black;");
    });
    nodes.forEach((node, i) => {
      node.removeAttribute("class");
      if (styles[i]) node.setAttribute("style", styles[i]);
    });
    const markup = new XMLSerializer().serializeToString(copy);
    return {
      dots,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${dots}" viewBox="0 0 320 ${height}"><foreignObject width="320" height="${height}">${markup}</foreignObject></svg>`,
    };
  } finally {
    holder.remove();
  }
}

export async function receiptPixels(copy) {
  const { svg, dots } = receiptSvg(copy);
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = dots;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, dots);
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, width, dots);
}

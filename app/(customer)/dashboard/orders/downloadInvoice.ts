import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export async function downloadInvoice(invoice: HTMLElement, reference: string) {
  await document.fonts.ready;
  const font = getComputedStyle(invoice).fontFamily;
  // html2canvas measures baselines with a 1px image in the live document.
  // Tailwind's block image reset puts that probe on a separate line.
  const metrics = document.createElement("style");
  metrics.textContent =
    'body > div > img[width="1"][height="1"][src^="data:image/gif"] { display: inline }';
  document.head.append(metrics);
  const canvas = await html2canvas(invoice, {
    scale: 3,
    logging: false,
    windowWidth: 900,
    // Use the same receipt at a fixed print width, outside the scrollable dialog.
    onclone(document, receipt) {
      document.body.replaceChildren(receipt);
      Object.assign(receipt.style, {
        width: "564px",
        fontFamily: font,
        lineHeight: "1.32",
      });
    },
  }).finally(() => metrics.remove());

  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const width = Math.min(180, (267 * canvas.width) / canvas.height);
  pdf.setProperties({ title: `Invoice ${reference}`, author: "Affinote" });
  pdf.addImage(
    canvas,
    "PNG",
    (210 - width) / 2,
    15,
    width,
    (width * canvas.height) / canvas.width,
  );
  pdf.save(`Affinote-Invoice-${reference}.pdf`);
}

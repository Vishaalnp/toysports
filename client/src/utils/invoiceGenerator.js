import jsPDF from "jspdf";
import "jspdf-autotable";

/* -------------------------
UTIL FUNCTIONS
--------------------------*/

const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const calculateSubtotal = (items = []) =>
  items.reduce((sum, item) => sum + (item.qty || 0) * (item.price || 0), 0);

/* -------------------------
MAIN GENERATOR
--------------------------*/

export const generateInvoice = (order = {}, user = {}) => {
  const doc = new jsPDF();

  const items = order?.orderItems || [];
  const address = order?.shippingAddress || {};

  const subtotal = calculateSubtotal(items);
  const shipping = order?.shippingPrice || 0;
  const discount = order?.discount || 0; // optional — you can remove if not needed
  const tax = order?.taxPrice ?? Math.round(subtotal * 0.18);
  const total = order?.totalPrice ?? subtotal + shipping + tax - discount;

  const rupee = "\u20B9"; // Indian Rupee symbol

  /* COLORS */
  const primary = [79, 70, 229];       // Indigo
  const primaryLight = [99, 102, 241];
  const grayDark = [30, 41, 59];
  const grayLight = [100, 116, 139];
  const grayBg = [249, 250, 251];

  /* HEADER - Full width banner */
  doc.setFillColor(...primary);
  doc.rect(0, 0, 210, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("TOYSPORTS", 20, 22);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Premium Toys & Sports Equipment", 20, 29);

  doc.setFontSize(9);
  doc.text("support@toysports.com  |  +91 98765 43210", 20, 35);

  /* INVOICE INFO - Right side floating card */
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...primaryLight);
  doc.setLineWidth(0.5);
  doc.roundedRect(135, 8, 65, 22, 4, 4, "FD");

  doc.setTextColor(...primary);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("TAX INVOICE", 167, 16, { align: "center" });

  doc.setFontSize(9);
  doc.setTextColor(...grayDark);
  const invoiceNo = order?.invoiceNumber || `INV-${(order?._id || "XXXXXX").slice(-6)}`;
  doc.text(invoiceNo, 167, 22, { align: "center" });

  doc.setTextColor(...grayLight);
  doc.setFontSize(8);
  doc.text(formatDate(order.createdAt || Date.now()), 167, 27, { align: "center" });

  /* BILLING & SHIPPING INFO */
  const infoY = 48;

  // Bill To
  doc.setFillColor(...grayBg);
  doc.roundedRect(15, infoY, 90, 42, 4, 4, "F");

  doc.setTextColor(...primary);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO", 20, infoY + 8);

  doc.setTextColor(...grayDark);
  doc.setFontSize(10);
  doc.text(user?.name || "Customer Name", 20, infoY + 16);

  doc.setFontSize(9);
  doc.setTextColor(...grayLight);
  if (user?.email) doc.text(user.email, 20, infoY + 23);
  if (user?.phone) doc.text(user.phone, 20, infoY + 29);

  if (address?.address) {
    const addr = `${address.address}${address.city ? ", " + address.city : ""}${
      address.state ? ", " + address.state : ""
    } ${address.pinCode || ""}`;
    doc.text(addr, 20, infoY + 35, { maxWidth: 80 });
  }

  // Invoice Details (right)
  doc.setFillColor(...grayBg);
  doc.roundedRect(110, infoY, 85, 42, 4, 4, "F");

  doc.setTextColor(...primary);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE DETAILS", 115, infoY + 8);

  doc.setFontSize(9);
  doc.setTextColor(...grayDark);
  doc.text(`Invoice No: ${invoiceNo}`, 115, infoY + 16);
  doc.text(`Date: ${formatDate(order.createdAt || Date.now())}`, 115, infoY + 23);
  doc.text(`Payment: ${order.paymentMethod || "N/A"}`, 115, infoY + 30);
  doc.text(`Status: ${order.orderStatus || "Pending"}`, 115, infoY + 37);

  /* ITEMS TABLE */
  const tableData = items.map((item, i) => [
    i + 1,
    item.name || "Item",
    item.qty || 1,
    `${rupee} ${formatCurrency(item.price || 0)}`,
    `${rupee} ${formatCurrency((item.qty || 1) * (item.price || 0))}`,
  ]);

  doc.autoTable({
    startY: infoY + 52,
    head: [["#", "Description", "Qty", "Unit Price", "Amount"]],
    body: tableData,
    theme: "striped",
    styles: { fontSize: 9, cellPadding: 3, textColor: grayDark },
    headStyles: {
      fillColor: primary,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: { halign: "left" },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: 85, halign: "left" },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 38, halign: "right" },
      4: { cellWidth: 38, halign: "right", fontStyle: "bold" },
    },
    margin: { left: 15, right: 15 },
    didParseCell: (data) => {
      if (data.column.index >= 3 && data.cell.text && data.cell.text.length > 0) {
        data.cell.text[0] = data.cell.text[0].replace(/^\s+/, ""); // clean spacing
      }
    },
  });

  /* TOTALS SECTION */
  const finalY = doc.lastAutoTable.finalY + 15;
  const labelX = 130;
  const valueX = 195;

  doc.setDrawColor(...primary);
  doc.setLineWidth(0.7);
  doc.line(15, finalY - 8, 195, finalY - 8);

  doc.setFontSize(10);
  doc.setTextColor(...grayLight);

  doc.text("Subtotal", labelX, finalY);
  doc.text(`${rupee} ${formatCurrency(subtotal)}`, valueX, finalY, { align: "right" });

  if (discount > 0) {
    doc.text("Discount", labelX, finalY + 7);
    doc.text(`- ${rupee} ${formatCurrency(discount)}`, valueX, finalY + 7, { align: "right" });
  }

  doc.text("Shipping", labelX, finalY + 14);
  doc.text(`${rupee} ${formatCurrency(shipping)}`, valueX, finalY + 14, { align: "right" });

  doc.text("GST (18%)", labelX, finalY + 21);
  doc.text(`${rupee} ${formatCurrency(tax)}`, valueX, finalY + 21, { align: "right" });

  doc.setDrawColor(...grayDark);
  doc.line(labelX - 5, finalY + 25, valueX + 5, finalY + 25);

  doc.setFontSize(12);
  doc.setTextColor(...grayDark);
  doc.setFont("helvetica", "bold");
  doc.text("Grand Total", labelX, finalY + 34);
  doc.text(`${rupee} ${formatCurrency(total)}`, valueX, finalY + 34, { align: "right" });

  /* FOOTER */
  doc.setFillColor(...primary);
  doc.rect(0, 280, 210, 17, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(
    "ToySports Pvt Ltd | Mumbai, Maharashtra | GSTIN: 27AABCT1234F1Z5",
    105,
    288,
    { align: "center" }
  );

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Thank you for shopping with ToySports!", 105, 294, { align: "center" });

  /* OUTPUT */
  const fileName = `Invoice_${invoiceNo.replace(/\//g, "-")}.pdf`;
  doc.save(fileName);

  return doc;
};

/* PRINT FUNCTION */
export const printInvoice = (order, user) => {
  const doc = generateInvoice(order, user);
  doc.autoPrint();
  doc.output("dataurlnewwindow");
};
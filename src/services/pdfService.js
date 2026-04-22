const PDFDocument = require("pdfkit");

const renderApplicationPdf = (application, res) => {
  const doc = new PDFDocument({
    margin: 50
  });

  res.setHeader(
    "Content-Disposition",
    `attachment; filename=application-${application._id}.pdf`
  );
  res.setHeader("Content-Type", "application/pdf");

  doc.pipe(res);

  doc
    .fontSize(20)
    .fillColor("#0b4f6c")
    .text("Public Scheme Registration System", { align: "center" })
    .moveDown(0.5);

  doc
    .fontSize(14)
    .fillColor("#111827")
    .text("Application Summary", { align: "center" })
    .moveDown(1.5);

  doc
    .roundedRect(50, 135, 495, 210, 10)
    .fillAndStroke("#f8fafc", "#d1d5db");

  doc
    .fillColor("#111827")
    .fontSize(12)
    .text(`Applicant Name: ${application.user.name}`, 75, 165)
    .text(`Applicant Email: ${application.user.email}`, 75, 195)
    .text(`Scheme Name: ${application.scheme.title}`, 75, 225)
    .text(`Status: ${application.status.toUpperCase()}`, 75, 255)
    .text(`Generated On: ${new Date().toLocaleDateString("en-IN")}`, 75, 285);

  doc
    .moveTo(75, 325)
    .lineTo(520, 325)
    .strokeColor("#94a3b8")
    .stroke();

  doc
    .fontSize(11)
    .fillColor("#334155")
    .text("Scheme Description", 75, 350)
    .moveDown(0.4)
    .text(application.scheme.description, {
      width: 445,
      align: "justify"
    })
    .moveDown(1)
    .text(`Remarks: ${application.remarks || "No remarks added yet."}`, {
      width: 445
    });

  doc.end();
};

module.exports = {
  renderApplicationPdf
};

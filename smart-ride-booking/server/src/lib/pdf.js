import PDFDocument from 'pdfkit';

const money = (value) => `Rs. ${Number(value || 0).toFixed(2)}`;
const date = (value) => (value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

export function generateTicketPdf(booking, user, bus, ride) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const ink = '#0f172a';
    const muted = '#64748b';
    const brand = '#4f46e5';

    doc.rect(0, 0, doc.page.width, 110).fill(brand);
    doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('SMART RIDE', 48, 38);
    doc.fontSize(10).font('Helvetica').fillColor('#e0e7ff').text('E-TICKET / BOOKING CONFIRMATION', 48, 70);

    doc.fillColor(ink).fontSize(18).font('Helvetica-Bold').text(`Booking ${booking.bookingId}`, 48, 140);
    doc.fillColor(muted).fontSize(10).font('Helvetica').text(`Issued ${date(booking.createdAt)}`, 48, 166);

    const boxY = 200;
    doc.roundedRect(48, boxY, 500, 150, 10).fillAndStroke('#f8fafc', '#e2e8f0');
    doc.fillColor(muted).fontSize(9).text('FROM', 70, boxY + 22);
    doc.fillColor(ink).fontSize(20).font('Helvetica-Bold').text(booking.from, 70, boxY + 38);
    doc.fillColor(muted).fontSize(9).font('Helvetica').text(date(ride?.departure || booking.travelDate), 70, boxY + 68);

    doc.fillColor(brand).fontSize(20).font('Helvetica-Bold').text('->', 280, boxY + 42);

    doc.fillColor(muted).fontSize(9).font('Helvetica').text('TO', 350, boxY + 22);
    doc.fillColor(ink).fontSize(20).font('Helvetica-Bold').text(booking.to, 350, boxY + 38);
    doc.fillColor(muted).fontSize(9).text(date(ride?.arrival), 350, boxY + 68);

    const infoY = 378;
    const row = (label, value, x, y) => {
      doc.fillColor(muted).fontSize(9).font('Helvetica').text(label, x, y);
      doc.fillColor(ink).fontSize(11).font('Helvetica-Bold').text(String(value ?? '-'), x, y + 14);
    };
    row('PASSENGER', user?.name || '-', 48, infoY);
    row('TICKET NO.', booking.ticketNo || booking.bookingId, 230, infoY);
    row('BUS', bus?.name || '-', 410, infoY);
    row('BUS TYPE', bus?.busType || '-', 48, infoY + 52);
    row('SEATS', booking.seats.map((s) => s.number).join(', '), 230, infoY + 52);
    row('BOARDING', booking.boardingPoint || booking.from, 410, infoY + 52);

    doc.moveTo(48, 470).lineTo(547, 470).stroke('#e2e8f0');

    doc.fillColor(ink).fontSize(13).font('Helvetica-Bold').text('Fare breakdown', 48, 490);
    const amounts = [
      ['Base fare', money(booking.subtotal)],
      ['Discount', `- ${money(booking.discount)}`],
      ['Taxes & fees', money(booking.tax)],
    ];
    let amountY = 518;
    amounts.forEach(([label, value]) => {
      doc.fillColor(muted).fontSize(10).font('Helvetica').text(label, 48, amountY);
      doc.fillColor(ink).text(value, 440, amountY, { width: 106, align: 'right' });
      amountY += 20;
    });
    doc.moveTo(48, amountY + 4).lineTo(547, amountY + 4).stroke('#e2e8f0');
    doc.fillColor(ink).fontSize(12).font('Helvetica-Bold').text('Total paid', 48, amountY + 16);
    doc.fillColor(brand).text(money(booking.totalAmount), 400, amountY + 16, { width: 146, align: 'right' });

    const footerY = 700;
    doc.roundedRect(48, footerY, 500, 70, 8).fill('#f1f5f9');
    doc.fillColor(muted).fontSize(9).font('Helvetica')
      .text('Please carry a valid photo ID and arrive at the boarding point 15 minutes before departure.', 66, footerY + 16, { width: 464 });
    doc.text('Status: ' + booking.status.toUpperCase() + '   |   Payment: ' + booking.paymentStatus.toUpperCase(), 66, footerY + 44, { width: 464 });

    doc.fillColor('#94a3b8').fontSize(8).text('Smart Ride Booking Platform  •  support@smartride.test', 48, 800, { width: 500, align: 'center' });
    doc.end();
  });
}

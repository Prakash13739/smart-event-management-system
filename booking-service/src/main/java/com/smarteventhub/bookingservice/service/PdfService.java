package com.smarteventhub.bookingservice.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.util.Map;

@Service
public class PdfService {

    @Autowired
    private QrCodeService qrCodeService;

    public byte[] generateTicketPdf(Map<String, Object> data) {
        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Set up fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, BaseColor.DARK_GRAY);
            Font headingFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.BLACK);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.BLACK);
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 10, BaseColor.GRAY);

            // Document Title
            Paragraph docTitle = new Paragraph("SMART EVENTHUB - TICKET PASS", titleFont);
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(25);
            document.add(docTitle);

            // Line Separator
            document.add(new Paragraph("----------------------------------------------------------------------------------------------------------------------------------"));

            // Event Info Section
            Paragraph eventHeading = new Paragraph("EVENT INFORMATION", headingFont);
            eventHeading.setSpacingBefore(15);
            eventHeading.setSpacingAfter(10);
            document.add(eventHeading);

            document.add(new Paragraph("Event Title: " + data.get("eventTitle"), normalFont));
            document.add(new Paragraph("Date & Time: " + data.get("date"), normalFont));
            document.add(new Paragraph("Venue: " + data.get("venue"), normalFont));
            document.add(new Paragraph("Seat(s): " + data.get("seats"), normalFont));
            document.add(new Paragraph("Tier: " + data.get("tier"), normalFont));
            document.add(new Paragraph("Ticket Number: " + data.get("ticketNumber"), normalFont));

            // Line Separator
            document.add(new Paragraph("----------------------------------------------------------------------------------------------------------------------------------"));

            // Payment Info Section
            Paragraph paymentHeading = new Paragraph("PAYMENT & TRANSACTION DETAILS", headingFont);
            paymentHeading.setSpacingBefore(10);
            paymentHeading.setSpacingAfter(10);
            document.add(paymentHeading);

            document.add(new Paragraph("Amount Paid: INR " + data.get("totalPaid"), normalFont));
            document.add(new Paragraph("Payment ID: " + data.get("paymentId"), normalFont));
            document.add(new Paragraph("Transaction Date: " + data.get("transactionDate"), normalFont));

            // Embed QR Code
            String qrText = (String) data.get("qrText");
            byte[] qrBytes = qrCodeService.generateQrCode(qrText, 150, 150);
            Image qrImage = Image.getInstance(qrBytes);
            qrImage.setAlignment(Element.ALIGN_CENTER);
            qrImage.setSpacingBefore(20);
            document.add(qrImage);

            // Footer instructions
            Paragraph footer = new Paragraph("Note: Present this QR code at the entrance for one-time scan check-in.", footerFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            footer.setSpacingBefore(15);
            document.add(footer);

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF: " + e.getMessage(), e);
        }

        return out.toByteArray();
    }
}

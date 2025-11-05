import nodemailer from "nodemailer";
import fs from "fs";

/**
 * Sends an email with optional attachments
 * @param {string|string[]} to - recipient email(s)
 * @param {string} subject - email subject
 * @param {string} text - plain text body
 * @param {string|string[]} attachments - path(s) to files to attach
 */
export const sendEmail = async(to, subject, text, attachments = []) => {
    const transporter = nodemailer.createTransport({
        service: "gmail", // or "outlook", or use custom SMTP config
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: `"PMS Reports" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        attachments: Array.isArray(attachments) ?
            attachments.map(file => ({ filename: file.split("/").pop(), path: file })) :
            [{ filename: attachments.split("/").pop(), path: attachments }]
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}`);
};
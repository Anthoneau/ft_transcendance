import nodemailer from "nodemailer";
import 'dotenv/config';
const mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});
export async function send_mail(mail, code) {
    try {
        await mailer.sendMail({
            from: process.env.SMTP_FROM,
            to: mail,
            subject: "Transcendance - Code de vérification",
            text: `Your verification code is: ${code}`,
        });
        console.log(`📧 Email sent to ${mail}`);
    }
    catch (error) {
        console.error("Email error:", error);
    }
}

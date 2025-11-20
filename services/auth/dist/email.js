import nodemailer from 'nodemailer';
export function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
export async function sendEmail(to, code) {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
    const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: to,
        subject: '2FA Code - Transcendance',
        html: `
      <h2>Code de vérification</h2>
      <p>Votre code de vérification à 2 facteurs est :</p>
      <h1 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px;">${code}</h1>
      <p>Ce code expire dans 5 minutes.</p>
      <p>Si vous n'avez pas demandé ce code, ignorez cet email.</p>
    `,
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent to ${to}`);
        return true;
    }
    catch (error) {
        console.error('❌ Error sending email:', error);
        return false;
    }
}

import { year } from "./functions";
import nodemailer from "nodemailer";

type MailOptions = {
  to: string,
  text: string,
  subject: string,
  messages: string[],
  code?: null | string,
  link?: { cap: string , address: string, title: string } | null,
}

type templateOptions = {
  title: string,
  messages: string[],
  code: string | null,
  link: { cap: string , address: string, title: string } | null
}

// Initialize transporter with better error handling
const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS ) throw new Error("Email credentials not configured");

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const generateTemplate = ({
  code,
  link,
  title,
  messages,
}: templateOptions ) => {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  
  // Font stack with multiple fallbacks
  const fontStack = "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

  // Regular template
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <!--[if mso]>
      <style>
        * { font-family: Arial, sans-serif !important; }
      </style>
      <![endif]-->
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        td { padding: 0; }
        table { border-spacing: 0; }
        body { margin: 0; padding: 0; }
        img { border: 0; display: block; }
      </style>
    </head>
    <body style="margin:0; padding:0; font-family:${fontStack}; background-color:#f4f4f4;">
      <!-- Main Container -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
        <tr>
          <td align="center" style="padding:20px 10px;">
            <!-- Email Content Container -->
            <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; max-width:600px; width:100%;">
              
              <!-- Logo at Top -->
              <tr>
                <td align="center" style="padding:30px 30px 10px;">
                  <img src="${baseUrl}/full-viewen-logo.png" alt="View-en+" width="120" style="display:block; border:0; height:auto; margin:0 auto;" />
                </td>
              </tr>
              
              <!-- Header Spacing -->
              <tr>
                <td style="padding:20px 30px;">
                  ${title ? `
                    <h1 style="margin:0 0 20px; color:#bb6a5e; font-size:24px; font-weight:600; line-height:1.4; font-family:${fontStack};">
                      ${title}
                    </h1>
                  ` : ""}
                  
                  <!-- If OTP type -->
                  ${
                    code && `<tr>
                      <td align="center" style="padding:50px;">
                        <div style="
                          background:#fff0e2;
                          padding:30px 20px;
                          border-radius:15px;
                          box-shadow:0 3px 6px rgba(0,0,0,0.15);
                          font-size:30px;
                          font-weight:700;
                          color:#323232;
                          letter-spacing:8px;
                          font-family:${fontStack};
                          line-height:1.2;
                        ">
                          ${code}
                        </div>
                      </td>
                    </tr>`
                  }

                  <!-- Messages -->
                  ${messages?.map((m) => `
                    <p style="margin:0 0 15px; color:#323232; font-size:15px; line-height:1.6; font-family:${fontStack};">
                      ${m}
                    </p>
                  `).join("") || ''}
                  
                  <!-- Link -->
                  ${ link ? `
                    <p style="margin:20px 0 0; color:#323232; font-size:15px; line-height:1.6; font-family:${fontStack};">
                      ${link.cap}
                      <a href="${baseUrl}${link.address}" style="color:#975998; text-decoration:underline; font-family:${fontStack};">
                        ${link.title}
                      </a>
                    </p>
                  ` : ""}
                </td>
              </tr>
              
              <!-- Action Buttons -->
              <tr>
                <td style="padding:0 30px 30px;">
                  <!--[if mso]>
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td width="48%" style="padding-bottom:15px;">
                  <![endif]-->
                  <div style="display:inline-block; width:48%; min-width:200px; vertical-align:top; margin-bottom:15px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="background-color:#fff0e2; border-radius:25px; border-bottom-right-radius:5px; box-shadow:0 2px 4px rgba(0,0,0,0.15);">
                          <a href="${baseUrl}/views/new" style="display:block; padding:10px 15px; text-decoration:none; color:#323232;">
                            <table cellpadding="0" cellspacing="0" border="0" width="100%">
                              <tr>
                                <td width="24" valign="middle">
                                  
                                </td>
                                <td style="padding-left:10px; font-size:14px; font-weight:600; color:#323232; font-family:${fontStack};">
                                  Create new view
                                </td>
                              </tr>
                            </table>
                          </a>
                        </td>
                      </tr>
                    </table>
                  </div>
                  <!--[if mso]>
                      </td>
                      <td width="4%"></td>
                      <td width="48%" style="padding-bottom:15px;">
                  <![endif]-->
                  <!--[if !mso]><!-->
                  <div style="display:inline-block; width:4%; min-width:10px;"></div>
                  <!--<![endif]-->
                  <div style="display:inline-block; width:48%; min-width:200px; vertical-align:top; margin-bottom:15px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="background-color:#fff0e2; border-radius:25px; border-bottom-right-radius:5px; box-shadow:0 2px 4px rgba(0,0,0,0.15);">
                          <a href="${baseUrl}/help" style="display:block; padding:10px 15px; text-decoration:none; color:#323232;">
                            <table cellpadding="0" cellspacing="0" border="0" width="100%">
                              <tr>
                                <td width="24" valign="middle">
                                  
                                </td>
                                <td style="padding-left:10px; font-size:14px; font-weight:600; color:#323232; font-family:${fontStack};">
                                  Read help pages
                                </td>
                              </tr>
                            </table>
                          </a>
                        </td>
                      </tr>
                    </table>
                  </div>
                  <!--[if mso]>
                      </td>
                    </tr>
                  </table>
                  <![endif]-->
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding:30px 30px 20px; border-top:1px solid #e0e0e0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="padding-bottom:20px;">
                        <a href="${baseUrl}" style="text-decoration:none; display:inline-block;">
                          <img src="${baseUrl}/full-viewen-logo.png" alt="View-en+" width="100" style="display:block; border:0; height:auto; margin:0 auto;" />
                        </a>
                        <p style="margin:10px 0 0; font-size:14px; color:#666666; font-family:${fontStack};">
                          Copyright © ${year}
                        </p>
                      </td>
                    </tr>
                    
                    <!-- Social Links -->
                    <tr>
                      <td align="center" style="padding-top:15px;">
                        <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                          <tr>
                            <td style="padding:0 7px;">
                              <a href="https://github.com/Nem-sol/View-en" target="_blank" style="color:#323232;">
                                <img src="${baseUrl}/icons/github.png" alt="GitHub" width="20" height="20" style="display:block; border:0;" />
                              </a>
                            </td>
                            <td style="padding:0 7px;">
                              <a href="#" target="_blank" style="color:#323232;">
                                <img src="${baseUrl}/icons/twitter.png" alt="Twitter" width="20" height="20" style="display:block; border:0;" />
                              </a>
                            </td>
                            <td style="padding:0 7px;">
                              <a href="#" target="_blank" style="color:#323232;">
                                <img src="${baseUrl}/icons/facebook.png" alt="Facebook" width="20" height="20" style="display:block; border:0;" />
                              </a>
                            </td>
                            <td style="padding:0 7px;">
                              <a href="#" target="_blank" style="color:#323232;">
                                <img src="${baseUrl}/icons/youtube.png" alt="YouTube" width="20" height="20" style="display:block; border:0;" />
                              </a>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    
                    <!-- Terms Link -->
                    <tr>
                      <td align="center" style="padding-top:20px;">
                        <a href="${baseUrl}/help/policy" style="font-size:14px; color:#975998; text-decoration:none; font-family:${fontStack};">
                          Terms and Policy
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

export default async function sendMail({
  to,
  text,
  link,
  subject,
  messages,
  code = null,
}: MailOptions ) {

  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      to,
      text,
      subject,
      from: `"View-en" <${process.env.EMAIL_USER}>`,
      html: generateTemplate({ 
        code,
        messages, 
        title: subject, 
        link: link || { 
          title: "View-en help",
          cap: "For more information, visit ", 
          address: "/help", 
        } 
      }),
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    if ( err instanceof Error ) console.error("Email send failed:", err.message);
    return false;
  }
}
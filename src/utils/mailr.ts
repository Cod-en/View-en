import nodemailer from "nodemailer"
import { newDate, year } from "./functions"

// ─── Content Block Types ───

type TextBlock = {
  type: "text"
  color?: string
  bold?: boolean
  content: string
  size?: "sm" | "md" | "lg"
  align?: "left" | "center" | "right"
}

type HeadingBlock = {
  color?: string
  type: "heading"
  content: string
  level?: 1 | 2 | 3
  align?: "left" | "center" | "right"
}

type CodeBlock = {
  type: "code"
  content: string           // OTP / verification code
  label?: string            // e.g. "Your verification code"
}

type DividerBlock = {
  color?: string
  type: "divider"
}

type SpaceBlock = {
  type: "space"
  size?: "sm" | "md" | "lg"
}

type BadgeBlock = {
  type: "badge"
  color?: string            // background color
  content: string
  textColor?: string
}

type AlertBlock = {
  type: "alert"
  content: string
  variant?: "info" | "warning" | "success" | "error"
}

type ListBlock = {
  type: "list"
  color?: string
  items: string[]
  ordered?: boolean
}

type ButtonBlock = {
  href: string              // relative or absolute URL
  type: "button"
  label: string
  color?: string            // background color
  full?: boolean            // full width
  textColor?: string
}

type LinkBlock = {
  type: "link"
  cap?: string              // text before the link
  title: string
  color?: string
  address: string
}

type ImageBlock = {
  src: string               // relative or absolute URL
  alt: string
  type: "image"
  width?: number
  align?: "left" | "center" | "right"
}

type KeyValueBlock = {
  type: "keyvalue"          // summary rows e.g. order/plan details
  rows: { key: string ; value: string }[]
}

type Variables = {
  id?: string
  url?: string
  name?: string
  date?: string
  code?: string
  keyword?: string
}

export type ContentBlock = TextBlock | HeadingBlock | CodeBlock | DividerBlock | SpaceBlock | BadgeBlock | AlertBlock | ListBlock | ButtonBlock | LinkBlock | ImageBlock | KeyValueBlock

// ─── Mail Options ───

export type Footer = {
  showSocial?: boolean
  showPolicy?: boolean
  showActions?: boolean            // show "Create view" / "Help" buttons
  customLinks?: { label: string ; href: string }[]
}

export type MailOptions = {
  to: string
  text?: string                       // plain-text fallback
  subject: string
  footer?: Footer
  variables: Variables
  blocks: ContentBlock[]             // replaces messages + code + link
}


const EMAIL_PASS = process.env.EMAIL_PASS
const EMAIL_USER = process.env.EMAIL_USER
const NEXTAUTH_URL = process.env.NEXTAUTH_URL
const fontStack = "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"

const alertColors: Record<string, { bg: string  ; border: string ; text: string }> = {
  info:    { bg: "#e8f4ff", border: "#3b8ad9", text: "#1a4f7a" },
  warning: { bg: "#fff8e1", border: "#f5a623", text: "#7a4f00" },
  success: { bg: "#e6f9f0", border: "#27ae60", text: "#145a32" },
  error:   { bg: "#fdecea", border: "#e74c3c", text: "#7b1c13" },
}

const spaceSize: Record<string, string> = { sm: "10px", md: "20px", lg: "40px" }
const textSize:  Record<string, string> = { sm: "13px", md: "15px", lg: "18px" }
const headingSize: Record<number, string> = { 1: "24px", 2: "20px", 3: "16px" }

// ─── Transporter ───

const createTransporter = () => {
  if (!EMAIL_USER || !EMAIL_PASS) throw new Error("Email credentials not configured")
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  })
}

// ─── Block Renderers ───

function renderBlock(block: ContentBlock, baseUrl: string): string {
  switch (block.type) {

    case "text":
      return `
        <p style="
          margin:0 0 15px
          color:${block.color || "#323232"}
          font-size:${textSize[block.size || "md"]}
          font-weight:${block.bold ? "600" : "400"}
          text-align:${block.align || "left"}
          line-height:1.6
          font-family:${fontStack}
        ">${block.content}</p>`

    case "heading":
      return `
        <h${block.level || 2} style="
          margin:0 0 15px
          font-weight:700
          line-height:1.4
          font-family:${fontStack}
          color:${block.color || "#bb6a5e"}
          text-align:${block.align || "left"}
          font-size:${headingSize[block.level || 2]}
        ">${block.content}</h${block.level || 2}>`

    case "code":
      return `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0">
          <tr>
            <td align="center">
              ${block.label ? `<p style="margin:0 0 10pxcolor:#666font-size:13pxfont-family:${fontStack}">${block.label}</p>` : ""}
              <div style="
                color:#323232
                font-size:32px
                font-weight:700
                padding:25px 30px
                background:#fff0e2
                border-radius:15px
                letter-spacing:10px
                display:inline-block
                font-family:${fontStack}
                box-shadow:0 3px 6px rgba(0,0,0,0.15)
              ">${block.content}</div>
            </td>
          </tr>
        </table>`

    case "divider":
      return `<hr style="border:none border-top:1px solid ${block.color || "#e0e0e0"}margin:20px 0" />`

    case "space":
      return `<div style="height:${spaceSize[block.size || "md"]}"></div>`

    case "badge":
      return `
        <span style="
          font-size:12px
          font-weight:600
          padding:4px 14px
          border-radius:20px
          margin-bottom:15px
          display:inline-block
          color:${block.textColor || "#323232"}
          background:${block.color || "#fff0e2"}
          font-family:${fontStack}
        ">${block.content}</span>`

    case "alert": {
      const a = alertColors[block.variant || "info"]
      return `
        <div style="
          margin:0 0 15px
          border-radius:6px
          padding:14px 18px
          background:${a.bg}
          border-left:4px solid ${a.border}
        ">
          <p style="margin:0color:${a.text}font-size:14pxline-height:1.5font-family:${fontStack}">
            ${block.content}
          </p>
        </div>`
    }

    case "list": {
      const tag = block.ordered ? "ol" : "ul"
      const items = block.items.map(item =>
        `<li style="color:${block.color || "#323232"}font-size:15pxline-height:1.8font-family:${fontStack}">${item}</li>`
      ).join("")
      return `<${tag} style="margin:0 0 15pxpadding-left:20px">${items}</${tag}>`
    }

    case "button": {
      const href = block.href.startsWith("http") ? block.href : `${baseUrl}${block.href}`
      return `
        <table ${block.full ? 'width="100%"' : ""} cellpadding="0" cellspacing="0" border="0" style="margin:10px 0">
          <tr>
            <td ${block.full ? 'width="100%"' : ""} style="
              background:${block.color || "#bb6a5e"}
              border-radius:25px
              border-bottom-right-radius:5px
            ">
              <a href="${href}" style="
                display:block
                font-size:14px
                font-weight:600
                text-align:center
                padding:12px 24px
                text-decoration:none
                font-family:${fontStack}
                color:${block.textColor || "#ffffff"}
              ">${block.label}</a>
            </td>
          </tr>
        </table>`
    }

    case "link": {
      const href = block.address.startsWith("http") ? block.address : `${baseUrl}${block.address}`
      return `
        <p style="margin:0 0 15pxfont-size:15pxline-height:1.6font-family:${fontStack}color:#323232">
          ${block.cap ? `${block.cap} ` : ""}
          <a href="${href}" style="color:${block.color || "#975998"}text-decoration:underlinefont-family:${fontStack}">
            ${block.title}
          </a>
        </p>`
    }

    case "image": {
      const src = block.src.startsWith("http") ? block.src : `${baseUrl}${block.src}`
      return `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0">
          <tr>
            <td align="${block.align || "center"}">
              <img src="${src}" alt="${block.alt}" width="${block.width || 200}"
                style="display:blockborder:0height:automax-width:100%" />
            </td>
          </tr>
        </table>`
    }

    case "keyvalue":
      return `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20pxborder-radius:8pxoverflow:hiddenborder:1px solid #e0e0e0">
          ${block.rows.map((row, i) => `
            <tr style="background:${i % 2 === 0 ? "#fafafa" : "#ffffff"}" >
              <td style="padding:10px 15pxfont-size:13pxfont-weight:600color:#666font-family:${fontStack}width:40%border-bottom:1px solid #e0e0e0">
                ${row.key}
              </td>
              <td style="padding:10px 15pxfont-size:14pxcolor:#323232font-family:${fontStack}border-bottom:1px solid #e0e0e0">
                ${row.value}
              </td>
            </tr>
          `).join("")}
        </table>`

    default:
      return ""
  }
}

// ─── Template ───

function generateTemplate(
  blocks: ContentBlock[],
  subject: string,
  baseUrl: string,
  footer: MailOptions["footer"] = {},
  variables?: Variables,
): string {
  const {
    showActions = true,
    showSocial = true,
    showPolicy = true,
    customLinks = [],
  } = footer

  const renderedBlocks = blocks.map(b => renderBlock(b, baseUrl)).join("\n")

  const socialIcons = [
    { name: "GitHub",   icon: "github.png",   href: "https://github.com/Cod-en/View-en" },
    { name: "Twitter",  icon: "twitter.png",  href: "#" },
    { name: "Facebook", icon: "facebook.png", href: "#" },
    { name: "YouTube",  icon: "youtube.png",  href: "#" },
  ]

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <!--[if mso]><style>* { font-family: Arial, sans-serif !important; }</style><![endif]-->
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        td { padding: 0; } table { border-spacing: 0; } body { margin: 0; padding: 0; } img { border: 0; display: block; }
      </style>
    </head>
    <body style="margin:0;padding:0;font-family:${fontStack};background-color:#f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
        <tr>
          <td align="center" style="padding:20px 10px;">
            <table width="600" cellpadding="0" cellspacing="0" border="0" style="background:#fff;max-width:600px;width:100%;">

              <!-- Logo -->
              <tr>
                <td align="center" style="padding:30px 30px 10px;">
                  <img src="${baseUrl}/full-viewen-logo.png" alt="View-en+" width="120" style="display:block;border:0;height:auto;margin:0 auto;" />
                </td>
              </tr>

              <!-- Subject heading -->
              <tr>
                <td style="padding:10px 30px 0;">
                  <h1 style="margin:0 0 20px;color:#bb6a5e;font-size:24px;font-weight:600;line-height:1.4;font-family:${fontStack};">
                    ${subject}
                  </h1>
                </td>
              </tr>

              <!-- Dynamic blocks -->
              <tr>
                <td style="padding:0 30px 20px;">
                  ${renderedBlocks}
                </td>
              </tr>

              ${showActions ? `
              <!-- Action Buttons -->
              <tr>
                <td style="padding:0 30px 30px;">
                  <div style="display:inline-block;width:48%;min-width:200px;vertical-align:top;margin-bottom:15px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                      <td style="background:#fff0e2;border-radius:25px;border-bottom-right-radius:5px;box-shadow:0 2px 4px rgba(0,0,0,0.15);">
                        <a href="${baseUrl}/leafs/new" style="display:block;padding:10px 15px;text-decoration:none;color:#323232;font-size:14px;font-weight:600;font-family:${fontStack};">
                          Create new leaf
                        </a>
                      </td>
                    </tr></table>
                  </div>
                  <div style="display:inline-block;width:4%;min-width:10px;"></div>
                  <div style="display:inline-block;width:48%;min-width:200px;vertical-align:top;margin-bottom:15px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                      <td style="background:#fff0e2;border-radius:25px;border-bottom-right-radius:5px;box-shadow:0 2px 4px rgba(0,0,0,0.15);">
                        <a href="${baseUrl}/help" style="display:block;padding:10px 15px;text-decoration:none;color:#323232;font-size:14px;font-weight:600;font-family:${fontStack};">
                          Read help pages
                        </a>
                      </td>
                    </tr></table>
                  </div>
                </td>
              </tr>` : ""}

              <!-- Footer -->
              <tr>
                <td style="padding:30px;border-top:1px solid #e0e0e0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="padding-bottom:15px;">
                        <img src="${baseUrl}/full-viewen-logo.png" alt="View-en+" width="100" style="display:block;border:0;height:auto;margin:0 auto 8px;" />
                        <p style="margin:0;font-size:13px;color:#999;font-family:${fontStack};">Copyright © ${year}</p>
                      </td>
                    </tr>

                    ${customLinks.length ? `
                    <tr>
                      <td align="center" style="padding-top:10px;">
                        ${customLinks.map(l => `
                          <a href="${l.href}" style="font-size:13px;color:#975998;text-decoration:none;margin:0 8px;font-family:${fontStack};">${l.label}</a>
                        `).join(" · ")}
                      </td>
                    </tr>` : ""}

                    ${showSocial ? `
                    <tr>
                      <td align="center" style="padding-top:15px;">
                        <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr>
                          ${socialIcons.map(s => `
                            <td style="padding:0 7px;">
                              <a href="${s.href}" target="_blank">
                                <img src="${baseUrl}/icons/${s.icon}" alt="${s.name}" width="20" height="20" style="display:block;border:0;" />
                              </a>
                            </td>
                          `).join("")}
                        </tr></table>
                      </td>
                    </tr>` : ""}
                    ${showPolicy ? `
                    <tr>
                      <td align="center" style="padding-top:15px;">
                        <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto; max-width:400px; width:100%;">
                          <tr>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/help/policy" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">Terms and Policy</a>
                            </td>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/plans" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">Plans</a>
                            </td>
                          </tr>
                          <tr>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/help/start-up" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">Getting Started</a>
                            </td>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/faq" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">FAQ</a>
                            </td>
                          </tr>
                          <tr>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/glass" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">Glass</a>
                            </td>
                            <td align="center" style="padding:4px 6px;">
                              <a href="${baseUrl}/about" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};white-space:nowrap;">About</a>
                            </td>
                          </tr>
                        </table>
                        <!--[if !mso]><!-->
                        <div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">
                          <div style="
                            display: grid;
                            grid-template-columns: repeat(3, 1fr);
                            gap: 6px 12px;
                            max-width: 420px;
                            margin: 0 auto;
                            padding-top: 4px;
                          ">
                            <a href="${baseUrl}/help/policy" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">Terms and Policy</a>
                            <a href="${baseUrl}/plans"       style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">Plans</a>
                            <a href="${baseUrl}/help/start-up" style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">Getting Started</a>
                            <a href="${baseUrl}/faq"         style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">FAQ</a>
                            <a href="${baseUrl}/glass"       style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">Glass</a>
                            <a href="${baseUrl}/about"       style="font-size:13px;color:#975998;text-decoration:none;font-family:${fontStack};text-align:center;white-space:nowrap;">About</a>
                          </div>
                        </div>
                        <!--<![endif]-->
                      </td>
                    </tr>` : ""}
                  </table>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `.replaceAll('<<url>>', baseUrl)
  .replaceAll('<<id>>', variables?.id?? '')
  .replaceAll('<<code>>', variables?.code?? '')
  .replaceAll('<<name>>', variables?.name?? '')
  .replaceAll('<<keyword>>', variables?.keyword?? '')
  .replaceAll('<<date>>', variables?.date?? newDate())
}

// ─── Send Mail ───

export default async function sendMail({
  to,
  blocks,
  footer,
  subject,
  variables,
  text = subject,
}: MailOptions): Promise<boolean> {
  try {
    const baseUrl = NEXTAUTH_URL || "http://localhost:3000"
    const transporter = createTransporter()

    await transporter.sendMail({
      to,
      text,
      subject,
      from: `"View-en" <${EMAIL_USER}>`,
      html: generateTemplate(blocks, subject, baseUrl, footer, variables),
    })

    return true
  } catch (err) {
    if (err instanceof Error) console.error("Email send failed:", err.message)
    return false
  }
}

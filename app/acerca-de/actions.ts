"use server";

import { Resend } from "resend";

export type ContactField = "name" | "email" | "message";

export type ContactValues = { name: string; email: string; message: string };

export type ContactState =
  | { status: "idle" }
  | { status: "success"; name: string }
  | {
      status: "error";
      fieldErrors?: Partial<Record<ContactField, string>>;
      formError?: string;
      values?: ContactValues;
    };

const LIMITS = { name: 60, email: 120, message: 2000 } as const;

// Sin espacios ni caracteres de control o de cabecera; exige dominio con punto.
const EMAIL_RE = /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]{2,}$/;

const SEND_ERROR = "NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.";

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validate(values: ContactValues) {
  const errors: Partial<Record<ContactField, string>> = {};

  if (!values.name) errors.name = "ESCRIBE TU NOMBRE";
  else if (values.name.length > LIMITS.name)
    errors.name = `MÁXIMO ${LIMITS.name} CARACTERES`;

  if (!values.email) errors.email = "ESCRIBE TU CORREO ELECTRÓNICO";
  else if (values.email.length > LIMITS.email || !EMAIL_RE.test(values.email))
    errors.email = "CORREO ELECTRÓNICO NO VÁLIDO";

  if (!values.message) errors.message = "ESCRIBE UN MENSAJE";
  else if (values.message.length > LIMITS.message)
    errors.message = `MÁXIMO ${LIMITS.message} CARACTERES`;

  return errors;
}

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values: ContactValues = {
    name: field(formData, "name").trim(),
    email: field(formData, "email").trim(),
    message: field(formData, "message").trim(),
  };

  // Honeypot: los bots rellenan el campo oculto. Se responde éxito sin enviar.
  if (field(formData, "website") !== "") {
    return { status: "success", name: values.name };
  }

  const fieldErrors = validate(values);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fieldErrors, values };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error(
      "[contacto] Faltan variables de entorno: RESEND_API_KEY, CONTACT_TO_EMAIL o CONTACT_FROM_EMAIL.",
    );
    return { status: "error", formError: SEND_ERROR, values };
  }

  // El nombre va al asunto: se colapsan saltos de línea y espacios repetidos.
  const subjectName = values.name.replace(/\s+/g, " ");
  const html = `<div style="font-family:sans-serif;line-height:1.5">
<p><strong>Nombre:</strong> ${escapeHtml(values.name)}</p>
<p><strong>Correo:</strong> ${escapeHtml(values.email)}</p>
<p><strong>Mensaje:</strong></p>
<p style="white-space:pre-wrap">${escapeHtml(values.message)}</p>
</div>`;
  const text = `Nombre: ${values.name}\nCorreo: ${values.email}\n\nMensaje:\n${values.message}`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: values.email,
      subject: `[Arcade Vault] Mensaje de ${subjectName}`,
      html,
      text,
    });
    if (error) {
      console.error("[contacto] Resend rechazó el envío:", error.name, error.message);
      return { status: "error", formError: SEND_ERROR, values };
    }
  } catch (err) {
    console.error("[contacto] Fallo inesperado al enviar:", err);
    return { status: "error", formError: SEND_ERROR, values };
  }

  return { status: "success", name: values.name };
}

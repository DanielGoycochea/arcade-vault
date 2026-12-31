"use client";

import { useActionState, useState } from "react";
import {
  sendContactMessage,
  type ContactField,
  type ContactState,
} from "@/app/acerca-de/actions";

const IDLE: ContactState = { status: "idle" };

// Cada envío correcto vuelve a montar el formulario (`key`) para empezar de cero.
export function ContactForm() {
  const [round, setRound] = useState(0);
  return <ContactFormInner key={round} onReset={() => setRound((r) => r + 1)} />;
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, IDLE);
  // Estado de error ya animado: el `shake` se reproduce una vez por respuesta.
  const [shaken, setShaken] = useState<ContactState | null>(null);

  const error = state.status === "error" ? state : null;
  const shake = error !== null && shaken !== state;
  const fieldErrors = error?.fieldErrors ?? {};

  const fieldProps = (name: ContactField) => ({
    name,
    defaultValue: error?.values?.[name] ?? "",
    "aria-invalid": fieldErrors[name] ? true : undefined,
    "aria-describedby": fieldErrors[name] ? `contact-${name}-error` : undefined,
  });

  const fieldError = (name: ContactField) =>
    fieldErrors[name] ? (
      <div className="field-error" id={`contact-${name}-error`} role="alert">
        {fieldErrors[name]}
      </div>
    ) : null;

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      action={formAction}
      noValidate
      onAnimationEnd={() => setShaken(state)}
    >
      {state.status === "success" ? (
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r"></span>
            <span className="dot y"></span>
            <span className="dot g"></span>
            <span className="term-title">VAULT-OS // TERMINAL</span>
          </div>
          <div className="term-body" role="status">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success">
              &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, {state.name.toUpperCase()}.
              <span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={onReset}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input id="contact-name" {...fieldProps("name")} placeholder="px_kai" autoComplete="name" />
            {fieldError("name")}
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input
              id="contact-email"
              type="email"
              {...fieldProps("email")}
              placeholder="jugador@vault.gg"
              autoComplete="email"
            />
            {fieldError("email")}
          </div>
          <div className="field">
            <label htmlFor="contact-message">MENSAJE</label>
            <textarea
              id="contact-message"
              rows={5}
              {...fieldProps("message")}
              placeholder="Cuéntanos qué tienes en mente…"
            ></textarea>
            {fieldError("message")}
          </div>

          {/* Honeypot: invisible para personas; los bots lo rellenan. */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="contact-website">Sitio web</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {error?.formError && (
            <div className="form-error" role="alert">
              <span className="tag">[ERROR]</span> {error.formError}
            </div>
          )}

          <button className="btn xl press" type="submit" style={{ width: "100%" }} disabled={pending}>
            {pending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      )}
    </form>
  );
}

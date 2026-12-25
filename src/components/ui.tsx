import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ART } from "./art";

export const Icon = ({ name }: { name: string }) => <svg className="icon" aria-hidden="true"><use href={`/icons.svg#${name}`} /></svg>;

/** The drawings are constant strings from art.ts, so nothing a person types ever reaches this. */
export const Art = ({ name, className }: { name: keyof typeof ART; className?: string }) =>
  <div className={`scene ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: ART[name]() }} />;

export const Logo = () => (
  <>
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#ffc61a" />
      <path d="M6 14.500L16 8l10 6.500M9 14v10h14V14" fill="none" stroke="#22304f" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 24v-5h4v5" fill="#22304f" />
    </svg>
    GuruMitra
  </>
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { icon?: string; look?: string; children: ReactNode };
export const Button = ({ icon, look = "", children, ...rest }: ButtonProps) =>
  <button type="button" {...rest} className={`btn ${look}`}>{icon && <Icon name={icon} />}{children}</button>;

export const PageHead = ({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) => (
  <div className="page-head"><div><h1>{title}</h1>{children && <p className="muted">{children}</p>}</div>{actions && <div className="actions">{actions}</div>}</div>
);

import { useState } from 'react';
import { Out, Tone } from '../components/bits.jsx';
import { useContent } from '../lib/content.jsx';
import { Reveal } from '../lib/motion.jsx';
import { duckStill } from '../lib/presets.js';
import { play } from '../lib/sound.js';

function Form() {
  const { contact, person } = useContent();
  const [state, setState] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('website')) return; // only bots fill this in
    data.delete('website');

    if (!contact.formEndpoint) {
      const body = `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
      window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(`Hello from ${data.get('name')}`)}&body=${encodeURIComponent(body)}`;
      setState('mail');
      play('sent');
      return;
    }
    setState('sending');
    try {
      const res = await fetch(contact.formEndpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setState('sent');
      play('sent');
    } catch {
      setState('failed');
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-row">
        <label>
          Your name
          <input name="name" type="text" autoComplete="name" required maxLength={80} />
        </label>
        <label>
          Your email
          <input name="email" type="email" autoComplete="email" required maxLength={120} />
        </label>
      </div>
      <label>
        What’s going on?
        <textarea name="message" rows={5} required maxLength={4000} />
      </label>
      <label className="form-trap" aria-hidden="true">
        Leave this empty
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-end">
        <button type="submit" className="button" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p role="status">
          {state === 'sent' && contact.success}
          {state === 'mail' && 'Your email app should be open with the message filled in.'}
          {state === 'failed' && (
            <>
              That didn’t send. Your message is still here, so try again, or write to <a href={`mailto:${person.email}`}>{person.email}</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}

function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          play('pop');
          setTimeout(() => setCopied(false), 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
    >
      <span className="copy-email">{email}</span>
      <span className="copy-hint" role="status">
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  );
}

export default function Contact() {
  const { contact, person, mascot, footer, theme } = useContent();
  return (
    <section id="contact" className="page contact">
      <Tone className="edge-top" rows={10} />
      <div className="wrap contact-grid">
        <div className="contact-text">
          <Reveal as="h2">{contact.title}</Reveal>
          {contact.text && <Reveal as="p">{contact.text}</Reveal>}
          <Reveal>
            <CopyEmail email={person.email} />
          </Reveal>
          {mascot.show && <img className="contact-duck" src={mascot.image || duckStill(theme.preset, 'side')} alt="" width="900" height="900" loading="lazy" draggable={false} />}
        </div>
        <Reveal kind="pop" className="contact-balloon">
          <Form />
        </Reveal>
      </div>
      <footer className="wrap foot">
        {theme.soundEffectText && (
          <p className="foot-next">
            <span lang="ja" aria-hidden="true">
              つづく
            </span>
            <span>To be continued</span>
          </p>
        )}
        <ul className="foot-links">
          {person.socials.map((s, i) => (
            <li key={i}>
              <Out href={s.url}>{s.label}</Out>
            </li>
          ))}
          <li>
            <a href="/resume/">Résumé</a>
          </li>
          <li>
            <a href="/contact.vcf" download>
              Save contact
            </a>
          </li>
        </ul>
        <p className="foot-note">
          © {new Date().getFullYear()} {person.name}. {footer.note}
          {footer.templateCredit && (
            <>
              {' '}
              <Out href="https://github.com/Tanay-Gupta/psyduck-devfolio">Template by Tanay Gupta</Out>.
            </>
          )}
        </p>
      </footer>
    </section>
  );
}

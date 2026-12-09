'use client';

import Link from 'next/link';
import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { captureVisitSource, trackEvent } from '@/lib/tracking';
import styles from './Button.module.css';

interface ButtonStyleProps {
  variant?: 'primary' | 'gold' | 'outline' | 'ghost' | 'link';
  trackPlacement?: string;
}

type ButtonProps = ButtonStyleProps & (
  | (ComponentPropsWithRef<'button'> & { href?: never })
  | (ComponentPropsWithRef<'a'> & { href: string })
);

export function Button(props: ButtonProps) {
  const { variant = 'primary', trackPlacement, className, ...control } = props;
  const classes = [styles.btn, styles[variant], className].filter(Boolean).join(' ');

  function trackClick(event: MouseEvent) {
    if (!event.defaultPrevented && trackPlacement) {
      trackEvent('cta_click', captureVisitSource(), { placement: trackPlacement });
    }
  }

  if (control.href !== undefined) {
    const { href, target, rel, onClick, ...link } = control;
    const handleClick: typeof onClick = (event) => {
      onClick?.(event);
      trackClick(event);
    };

    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) {
      const webLink = /^(?:https?:|\/\/)/i.test(href);
      const linkTarget = target ?? (webLink ? '_blank' : undefined);
      const linkRel = linkTarget === '_blank' ? [rel, 'noopener'].filter(Boolean).join(' ') : rel;
      return <a {...link} href={href} target={linkTarget} rel={linkRel} className={classes} onClick={handleClick} />;
    }

    return <Link {...link} href={href} target={target} rel={rel} className={classes} onClick={handleClick} />;
  }

  const { type = 'button', onClick, ...button } = control;
  return (
    <button {...button} type={type} className={classes} onClick={(event) => {
      onClick?.(event);
      trackClick(event);
    }} />
  );
}

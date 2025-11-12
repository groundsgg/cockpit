"use client";

import Link, { type LinkProps } from "next/link";
import * as React from "react";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/types";

type LocaleLinkProps = Omit<LinkProps, "href"> & {
  href: string;
  locale?: Locale;
  className?: string;
  children?: React.ReactNode;
};

export function LocaleLink({
  href,
  locale,
  className,
  children,
  ...props
}: LocaleLinkProps) {
  const currentLocale = useLocale();
  const effectiveLocale = locale ?? currentLocale;
  const prefixed = href.startsWith("/")
    ? `/${effectiveLocale}${href}`
    : `/${effectiveLocale}/${href}`;

  return (
    <Link href={prefixed} className={className} {...props}>
      {children}
    </Link>
  );
}

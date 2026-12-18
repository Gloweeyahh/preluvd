import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  label?: string;
};

export default function BrandLogo({ className = "", label = "Preluvd home" }: BrandLogoProps) {
  return (
    <Link href="/" className={`pl-brand-logo ${className}`.trim()} aria-label={label}>
      <img src="/images/preluvd-logo.png" alt="Preluvd" width={141} height={44} />
    </Link>
  );
}

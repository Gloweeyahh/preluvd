import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  label?: string;
  variant?: "mark" | "full";
};

export default function BrandLogo({
  className = "",
  label = "Preluvd home",
  variant = "mark",
}: BrandLogoProps) {
  const image = variant === "full"
    ? { src: "/images/LOGO%20FULL.png", width: 2160, height: 720 }
    : { src: "/images/LOGO.png", width: 1280, height: 1280 };

  return (
    <Link
      href="/"
      className={`pl-brand-logo pl-brand-logo-${variant} ${className}`.trim()}
      aria-label={label}
    >
      <img src={image.src} alt="Preluvd" width={image.width} height={image.height} />
    </Link>
  );
}

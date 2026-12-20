import Image from "next/image";
import sephora from "../../../public/company-logos/sephora-icon.png";
import dashclicks from "../../../public/company-logos/dashclicks-icon.png";
import zeltalabs from "../../../public/company-logos/zeltalabs.png";
import resourceplan from "../../../public/company-logos/resourceplan-logo.jpg";
import demons from "../../../public/company-logos/demons-logo.png";

const LOGOS = {
  sephora,
  dashclicks,
  zeltalabs,
  resourceplan,
  demons,
};

export default function CompanyLogo({
  company,
  size = 44,
  className = "",
}: {
  company: string;
  size?: number;
  className?: string;
}) {
  const logo = LOGOS[company.toLowerCase() as keyof typeof LOGOS];
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${company.toLowerCase() === "sephora" ? "bg-black" : "border border-stone-300/70 bg-white dark:border-slate-700"} ${className}`}
    >
      {logo ? (
        <Image
          src={logo}
          alt=""
          width={size}
          height={size}
          unoptimized
          className={company.toLowerCase() === "zeltalabs" ? "h-full w-full object-contain p-0.5" : "h-full w-full object-cover"}
        />
      ) : (
        <span className="font-semibold text-stone-700" aria-label={company}>{company.slice(0, 2)}</span>
      )}
    </span>
  );
}

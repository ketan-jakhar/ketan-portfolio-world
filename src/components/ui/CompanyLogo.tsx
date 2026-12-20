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

export default function CompanyLogo({ company }: { company: string }) {
  const logo = LOGOS[company.toLowerCase() as keyof typeof LOGOS];
  return (
    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-stone-300/70 bg-white dark:border-slate-700">
      {logo ? (
        <Image
          src={logo}
          alt=""
          width={44}
          height={44}
          unoptimized
          className={company.toLowerCase() === "zeltalabs" ? "h-full w-full object-contain p-1" : "h-full w-full object-cover"}
        />
      ) : (
        <span className="font-semibold text-stone-700" aria-label={company}>{company.slice(0, 2)}</span>
      )}
    </span>
  );
}

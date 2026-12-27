import type { FC } from "react";
import IconComponent from "../../../assets/icons/IconComponent";
import { RESUME_DOWNLOAD_URL } from "../../../lib/config/resume";

type DownloadCVProps = {
  iconOnly?: boolean;
};

/**
 * Resume download button. Its size never changes on hover — only the fill
 * and the icon animate — so the hover area stays put and can't flicker.
 */
const DownloadCV: FC<DownloadCVProps> = ({ iconOnly }) => {
  const disabled = !RESUME_DOWNLOAD_URL;

  return (
    <a
      href={RESUME_DOWNLOAD_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download CV"
      aria-disabled={disabled}
      className={`group border-primary-orange relative flex h-[42px] shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl border-1 font-semibold shadow-[0_10px_20px_rgba(51,51,51,0.2)] transition-[transform,color] duration-300 hover:text-white active:scale-95 ${
        iconOnly ? "w-[50px]" : "w-[160px] px-4"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      {/* Gradient that rises to fill the button on hover */}
      <span className="pointer-events-none absolute inset-0 translate-y-full bg-[linear-gradient(135deg,#fa982c,#f95720)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0" />

      <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden">
        <IconComponent
          iconName="download"
          className="absolute transition-transform duration-300 group-hover:translate-y-6"
        />
        <IconComponent
          iconName="download"
          className="absolute -translate-y-6 transition-transform duration-300 group-hover:translate-y-0"
        />
      </span>
      {!iconOnly && (
        <span className="relative text-nowrap transition-colors duration-300 group-hover:text-white">
          Download CV
        </span>
      )}
    </a>
  );
};

export default DownloadCV;

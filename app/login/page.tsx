import { Nunito } from "next/font/google";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

const nunito = Nunito({ subsets: ["latin"] });

export default function LoginPage() {
  return (
    <main
      className={`${nunito.className} relative grid min-h-svh place-items-center overflow-clip
        bg-[#fdf6f8] bg-[url(/login/corner.svg),url(/login/clouds.svg)] bg-no-repeat
        bg-position-[left_top,center_bottom] bg-size-[min(23vw,32svh)_auto,100%_min(28vw,16.8svh)]
        pt-16 pb-4 text-center text-[#391922] sm:pt-[calc(1rem+0.45svh)]`}
    >
      <Link
        href="/"
        className="absolute top-3 left-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full
          border border-[#e3cdd3] bg-white/80 px-4 text-sm font-bold transition-colors
          hover:bg-[#ffe4a6] focus-visible:outline-2 focus-visible:outline-offset-4
          focus-visible:outline-[#8a5bbb] sm:top-6 sm:left-6"
      >
        <ArrowLeft aria-hidden size={18} />
        Back to home
      </Link>

      <div className="@container w-full max-w-[clamp(40rem,91.5svh,75rem)]">
        <div
          className="isolate flex flex-col items-center 
            bg-size-[100%_100%] bg-center bg-no-repeat"
        >
          <div
            className="flex items-center gap-[1.4cqw] text-2xl leading-none
              font-extrabold tracking-[-0.04em] 
              before:aspect-77/72 before:w-[1.42em] before:bg-[url(/login/pencil.svg)]
              before:bg-contain before:bg-center before:bg-no-repeat"
          >
            Affinote
          </div>

          <h1
            className="mt-[clamp(1.5rem,6svh,3.5rem)] text-[8.6cqw] leading-tight font-extrabold
              tracking-[-0.01em] sm:mt-[5cqw] sm:text-[6.67cqw]"
          >
            Your Happy Little{" "}
            <span
              className="relative mx-auto mt-[0.1em] block w-[4.9em] leading-[1.32] tracking-[0.002em]
                text-[#522026] before:absolute before:inset-0 before:-top-[0.1em] before:-right-[0.6em]
                before:-z-1 before:bg-[url(/login/highlight.svg)] before:bg-contain before:bg-center before:bg-no-repeat"
            >
              Corner
            </span>
          </h1>

          <p
            className="mt-4 w-[min(19em,84%)] text-[max(1rem,3.25cqw)] leading-[1.43] font-[350]
              tracking-[0.015em] text-balance text-[#4b2a37] sm:mt-[1.85cqw] sm:w-[min(23em,88%)]
              sm:text-[max(1rem,2.63cqw)]"
          >
            Sign in to access your gifts, customize templates and keep your
            memories all in one place.
          </p>

          <button
            type="button"
            disabled
            className="relative mt-[4.75em] flex min-h-[4.25em] w-[min(84%,20.7em)] items-center
              justify-center gap-[0.88em] rounded-[1.12em] border-[max(1px,0.13cqw)] border-[#e3cdd3]
              bg-[#fdfafd] p-[0.5em] text-[clamp(0.92rem,4.1cqw,1.33rem)] font-[750] text-inherit
              shadow-[0_0.05em_0_#dac9cf,0_0.5em_1em_#6a233016]
              sm:mt-[11.75cqw] sm:w-[56.83%] sm:pl-[0.9em] sm:text-[2.75cqw]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-[calc(100%-0.32em)] left-1/2
                aspect-240/106 w-[7.3em] -translate-x-1/2 bg-[url(/login/cat.svg)] bg-contain bg-center bg-no-repeat"
            />
            <FcGoogle aria-hidden className="text-[1.85em]" />
            Continue with Google
            <span
              aria-hidden
              className="pointer-events-none absolute -top-[4.3em] right-0 -z-1 aspect-274/345 w-[3.5em]
                bg-[url(/login/plane.svg)] bg-contain bg-center bg-no-repeat
                sm:-top-[9.3cqw] sm:right-auto sm:left-[93%] sm:z-auto sm:w-[22.8cqw]"
            />
          </button>

          <div
            aria-hidden
            className="mt-[clamp(1.5rem,6svh,3.5rem)] aspect-536/222 w-[62%] bg-[url(/login/gifts.svg)]
              bg-contain bg-center bg-no-repeat sm:mt-[5.75cqw] sm:w-[44.66%]"
          />
        </div>
      </div>
    </main>
  );
}

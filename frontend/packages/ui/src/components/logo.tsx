import { cn } from "cn"

type LogoProps = Omit<
  React.ComponentProps<"img">,
  "src" | "alt" | "width" | "height"
> & {
  locale?: "en" | "ar"
}

// Served from each app's public folder (logo_en.svg / logo_ar.svg): vector
// drawings sharing a 112.5 x 60 viewBox, so width/height only reserve layout
// space. The purple wordmark is faint on dark backgrounds until a light
// variant exists.
function Logo({ locale = "en", className, ...props }: LogoProps) {
  return (
    <img
      src={`/logo_${locale}.svg`}
      width={150}
      height={80}
      alt="Nemouw"
      className={cn("h-10 w-auto", className)}
      {...props}
    />
    //  dark:brightness-0 dark:invert
  )
}

export { Logo }

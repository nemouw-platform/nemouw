/**
 * The logo's mark (the figure rising between two leaves, with its star),
 * in one color, for decoration: e.g. a faint watermark on a brand block.
 * Drawn after the raster logo; the veins are cut out of the leaves.
 */
export function LeafMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 110 120"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden
      {...props}
    >
      <path d="M35 11C36 17 38 19 44 20C38 21 36 23 35 29C34 23 32 21 26 20C32 19 34 17 35 11Z" />
      <circle cx="61" cy="40" r="10.5" />
      <path d="M14 31C32 34 52 46 57 68C61 86 54 104 28 111C46 101 51 90 48 82C32 80 14 66 14 31ZM28 56C38 60 45 71 45 84C41 72 36 64 28 56Z" />
      <path d="M64 86C64 66 78 52 99 49C99 70 86 84 64 86ZM68 80C74 70 82 62 92 57C84 64 76 72 68 80Z" />
    </svg>
  )
}

import Link from "next/link";

// For links that may point to a section of a page, like "/#request". Next.js's Link does nothing when that section
// is already in the address, so a second click on "Find a tutor" didn't scroll. A plain link always does.
export default function SectionLink({ href, ...props }: React.ComponentProps<"a"> & { href: string }) {
  return href.includes("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

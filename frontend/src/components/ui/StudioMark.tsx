import Image from "next/image";

// Studio credit for the colophon. The supplied lockup is a square canvas with
// transparent margins, so the frame crops it to the artwork; the mark is white
// and gold, so it keeps a black plate instead of sitting straight on the page.
export default function StudioMark() {
  return (
    <span className="inline-flex shrink-0 items-center bg-black px-2.5 py-2">
      <span className="relative block aspect-[1063/307] h-9">
        <Image
          src="/CD-studio-logo.png"
          alt="CD Studio - design, technology, automation"
          fill
          sizes="125px"
          className="object-cover"
          style={{ objectPosition: "50% 48.1%" }}
        />
      </span>
    </span>
  );
}

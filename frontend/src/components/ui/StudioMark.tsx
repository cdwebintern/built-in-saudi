import Image from "next/image";

// Studio credit for the colophon. The mark is a transparent circular stamp, so
// it sits straight on the page and needs no plate behind it.
export default function StudioMark() {
  return (
    <Image
      src="/CD-studio-logo.png"
      alt="Crafted by CD Studio"
      width={4250}
      height={4250}
      sizes="96px"
      className="h-24 w-24 shrink-0"
    />
  );
}

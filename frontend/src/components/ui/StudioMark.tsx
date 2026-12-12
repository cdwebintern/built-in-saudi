import Image from "next/image";

// Studio credit. The mark is a transparent circular stamp, so it sits straight
// on the page and needs no plate behind it.
export default function StudioMark({ size = 96 }: { size?: number }) {
  return (
    <Image
      src="/CD-logo.png"
      alt="Crafted by CD Studio"
      width={4250}
      height={4250}
      sizes={`${size}px`}
      style={{ width: size, height: size }}
      className="shrink-0"
    />
  );
}

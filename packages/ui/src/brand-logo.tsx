import Image from "next/image";
import { brandName } from "./brand";

export function BrandLogo({ eager = false }: { eager?: boolean }) {
  return <Image
    src="/brand/bgsorteosrd.svg"
    alt={brandName}
    width={2056}
    height={490}
    className="brand-logo"
    loading={eager ? "eager" : "lazy"}
    unoptimized
  />;
}

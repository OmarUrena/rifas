import Image from "next/image";

export function BrandLogo({ symbol = false, eager = false }: { symbol?: boolean; eager?: boolean }) {
  return <Image
    src={symbol ? "/brand/bernal-sorteos-isotipo-B.svg" : "/brand/bernal-sorteos-horizontal-fondo-oscuro.svg"}
    alt="Bernal Sorteos"
    width={symbol ? 271 : 1050}
    height={symbol ? 274 : 276}
    className={symbol ? "brand-symbol" : "brand-logo"}
    loading={eager ? "eager" : "lazy"}
    unoptimized
  />;
}

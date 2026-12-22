import { brandName } from "@sorteos/ui/brand";
import Link from "next/link";
import { SectionContainer } from "./ui";
import { BrandLogo } from "./brand-logo";
export function Footer() {
  return <footer className="footer"><SectionContainer className="footer-inner"><div><Link href="/" className="brand" aria-label={`${brandName} · Inicio`}><BrandLogo /></Link><p>Grandes ilusiones. Información clara.</p></div><p>República Dominicana · RD$</p><div className="footer-links"><Link href="/ayuda">Ayuda</Link></div></SectionContainer></footer>;
}

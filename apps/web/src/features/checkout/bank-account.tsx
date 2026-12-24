import Image from "next/image";
import { Button } from "@/components/ui";
import type { BankAccount } from "./api";

const bankLogos = new Map([
  ["asociacion cibao", "cibao"],
  ["asociacion cibao de ahorros y prestamos", "cibao"],
  ["bhd", "bhd"],
  ["banco bhd", "bhd"],
  ["banreservas", "banreservas"],
  ["banco de reservas", "banreservas"],
]);

export function BankAccountCard({ bank, onCopy }: { bank: BankAccount; onCopy: () => void }) {
  const bankName = bank.bankName.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
  const logo = bankLogos.get(bankName);
  const type = bank.accountType === "SAVINGS" ? "Ahorros" :
    bank.accountType === "CHECKING" ? "Corriente" : bank.accountType;

  return <article className="bank-account-card">
    <header className="bank-account-heading">
      {logo && <span className="bank-account-logo">
        <Image src={`/banks/${logo}.png`} alt="" width={112} height={34} />
      </span>}
      <h4>{bank.bankName}</h4>
    </header>
    <dl className="bank-account">
      <div><dt>Tipo de cuenta</dt><dd>{type}</dd></div>
      <div><dt>Número de cuenta</dt><dd>{bank.accountDisplay}</dd></div>
      <div><dt>Titular</dt><dd>{bank.holderName}</dd></div>
      {bank.holderDocument && <div><dt>Cédula</dt><dd>{bank.holderDocument}</dd></div>}
      <div><dt>Moneda</dt><dd>{bank.currency}</dd></div>
    </dl>
    <Button type="button" className="button-secondary" onClick={onCopy}>Copiar cuenta de {bank.bankName}</Button>
  </article>;
}

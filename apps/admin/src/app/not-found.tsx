import { ButtonLink } from "@sorteos/ui";
export default function NotFound() {
  return <main className="admin-app"><div className="admin-access-form"><h1>No encontramos esta página</h1><p>Comprueba la dirección del panel administrativo.</p><ButtonLink href="/admin">Volver al panel</ButtonLink></div></main>;
}

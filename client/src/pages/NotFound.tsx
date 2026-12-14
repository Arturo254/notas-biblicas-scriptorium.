import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { BrandMark } from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="boot not-found">
      <BrandMark size={44} />
      <p className="mono">Error 404</p>
      <h1>Este folio no está en el códice.</h1>
      <p className="nf-sub">La página que buscas no existe o fue movida.</p>
      <Link href="/" className="btn btn-gold"><ArrowLeft size={16} /> Volver al inicio</Link>
    </main>
  );
}

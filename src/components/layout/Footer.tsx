import Container from "@/components/layout/Container";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-white">
      <Container className="py-10 text-sm text-neutral-600">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} France Courtier. Tous droits réservés.</p>
          <p>Lille · contact@francecourtier.fr · 06 28 90 61 30</p>
        </div>
      </Container>
    </footer>
  );
}
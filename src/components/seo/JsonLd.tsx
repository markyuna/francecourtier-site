// src/components/seo/JsonLd.tsx
// Données structurées schema.org. `<` est échappé pour qu’aucune valeur ne
// puisse fermer la balise <script>.
export default function JsonLd({data}: {data: object}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, "\\u003c")}}
    />
  );
}

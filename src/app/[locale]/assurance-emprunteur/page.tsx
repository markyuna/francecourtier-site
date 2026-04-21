import {setRequestLocale} from "next-intl/server";

type Props = {
  params: Promise<{locale: string}>;
};

export default async function AssuranceEmprunteurPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <div className="px-6 py-24">Page Assurance emprunteur</div>;
}
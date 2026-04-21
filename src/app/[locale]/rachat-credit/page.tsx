import {setRequestLocale} from "next-intl/server";

type Props = {
  params: Promise<{locale: string}>;
};

export default async function RachatCreditPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <div className="px-6 py-24">Page Rachat de crédit</div>;
}
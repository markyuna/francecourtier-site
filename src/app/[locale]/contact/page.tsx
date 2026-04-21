import {setRequestLocale} from "next-intl/server";
import ContactForm from "@/components/contact/ContactForm";

type Props = {
  params: Promise<{locale: string}>;
};

export default async function ContactPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <div className="px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-8 text-4xl font-semibold tracking-tight">Contact</h1>
        <ContactForm />
      </div>
    </div>
  );
}
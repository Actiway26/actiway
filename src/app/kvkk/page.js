import LegalPage from "@/components/LegalPage";
import { kvkk } from "@/content/legal";
import { brand } from "@/config/brand";

export const metadata = { title: `KVKK Aydınlatma Metni | ${brand.name}` };
export default function Page() { return <LegalPage doc={kvkk} />; }

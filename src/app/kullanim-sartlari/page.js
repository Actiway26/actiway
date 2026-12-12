import LegalPage from "@/components/LegalPage";
import { terms } from "@/content/legal";
import { brand } from "@/config/brand";

export const metadata = { title: `Kullanım Şartları | ${brand.name}` };
export default function Page() { return <LegalPage doc={terms} />; }

import { Landing, routeMetadata } from "@/components/Landing";

export const metadata = routeMetadata("partner");

export default function Page() {
  return <Landing route="partner" />;
}

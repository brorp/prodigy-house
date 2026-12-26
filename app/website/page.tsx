import { Landing, routeMetadata } from "@/components/Landing";

export const metadata = routeMetadata("website");

export default function Page() {
  return <Landing route="website" />;
}

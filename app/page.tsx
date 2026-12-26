import { Landing, routeMetadata } from "@/components/Landing";

export const metadata = routeMetadata("umum");

export default function Page() {
  return <Landing route="umum" />;
}

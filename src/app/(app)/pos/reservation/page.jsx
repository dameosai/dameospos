import ReservationView from "./ReservationView";
import { reservationMetadata } from "@/components/pos/metadata";

// Metadata imported from the separate metadata file
// Set to "follow" and index for public booking discovery
export const metadata = reservationMetadata;

export default function ReservationPage() {
  return <ReservationView />;
}

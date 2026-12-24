import { redirect } from "next/navigation";

export const metadata = {
  title: "Offer Calculator & Request | Amigos Maler",
  description: "Calculate your estimated AMIGOS MALER project price and request a personal offer."
};

export default function OfferCalculatorPage() {
  redirect("/#quote");
}

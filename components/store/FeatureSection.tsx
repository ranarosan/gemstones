import { Award, Truck, Shield, RefreshCw } from "lucide-react";

const features = [
  {
    icon: Award,
    title: "Certified Diamonds",
    description: "Every stone is GIA certified for unmatched quality and authenticity.",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Complimentary insured delivery on every order, worldwide.",
  },
  {
    icon: Shield,
    title: "Lifetime Warranty",
    description: "Each piece is backed by our lifetime craftsmanship guarantee.",
  },
  {
    icon: RefreshCw,
    title: "30-Day Returns",
    description: "Not in love? Return any item within 30 days for a full refund.",
  },
];

export function FeatureSection() {
  return (
    <section className="bg-white py-20">
      <div className="container">
        <div className="text-center">
          <p className="mb-2 text-sm uppercase tracking-[0.3em] text-gold">The GemStones Promise</p>
          <h2 className="font-serif text-4xl font-bold">Why Choose GemStones</h2>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                <f.icon className="h-6 w-6 text-gold" />
              </div>
              <h3 className="mt-4 font-serif text-xl">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

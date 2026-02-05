import { OrdersList } from "@/components/orders-list";

export default function Home() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-2">
      <div className="grid gap-6">
        <section>
          <h2 className="mb-4 text-3xl font-medium">Orders</h2>
          <OrdersList />
        </section>
      </div>
    </div>
  );
}

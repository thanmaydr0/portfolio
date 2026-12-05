import { notFound } from 'next/navigation';
import { KitchenSinkClient } from './KitchenSinkClient';

export default function KitchenSinkPage() {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }

  return <KitchenSinkClient />;
}

import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';

export const metadata: Metadata = {
  title: 'Reseptori - Yhteinen Reseptikirja',
  description: 'Yhteinen reseptikirja sinulle ja puolisollesi',
};

export default function Page() {
  return <HomePage />;
}

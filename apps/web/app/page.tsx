import { redirect } from 'next/navigation';
import { ORDER_PAGE_PATH } from '@coding-coach/content';

export default function Home() {
  redirect(ORDER_PAGE_PATH);
}

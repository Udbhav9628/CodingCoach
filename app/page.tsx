import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/learn?topicId=order-summary');
}

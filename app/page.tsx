import { createClient } from '@/utils/supabase/server';
import TaskManager from './TaskManager';

export default async function Home() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return <TaskManager userId={user.id} />;
}

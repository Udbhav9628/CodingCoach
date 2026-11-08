import { createClient } from './supabase/client';

const supabase = createClient();

// Exercises already saved during this page's life, so resubmitting doesn't ask the database again.
const savedThisSession = new Set<string>();

export async function markExerciseCompleted(exerciseId: string): Promise<void> {
  if (savedThisSession.has(exerciseId)) return;
  try {
    // getSession reads the stored session; getUser would call Supabase on every submit, and the
    // database's row-level security checks the token again on the insert anyway.
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;

    if (!user) return;

    const { error } = await supabase.from('user_completed_exercises').insert({
      user_id: user.id,
      exercise_id: exerciseId,
    });

    // We ignore uniqueness constraint errors (23505) because that just means it's already completed.
    if (error && error.code !== '23505') {
      console.error('Supabase insert error:', error);
      return;
    }
    savedThisSession.add(exerciseId);
  } catch (error) {
    console.error('Error saving progress to DB:', error);
  }
}

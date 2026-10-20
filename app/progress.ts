import { createClient } from '@/app/supabase/client';

const supabase = createClient();

export async function markExerciseCompleted(exerciseId: string): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from('user_completed_exercises').insert({
      user_id: user.id,
      exercise_id: exerciseId,
    });

    // We ignore uniqueness constraint errors (23505) because that just means it's already completed.
    if (error && error.code !== '23505') {
      console.error('Supabase insert error:', error);
    }
  } catch (error) {
    console.error('Error saving progress to DB:', error);
  }
}

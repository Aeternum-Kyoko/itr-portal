import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const difficultyVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      difficulty: {
        BEGINNER: 'bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/20',
        INTERMEDIATE: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20',
        ADVANCED: 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20',
      },
    },
    defaultVariants: { difficulty: 'BEGINNER' },
  }
);

interface DifficultyPillProps extends VariantProps<typeof difficultyVariants> {
  className?: string;
}

export function DifficultyPill({ difficulty, className }: DifficultyPillProps) {
  return (
    <span className={cn(difficultyVariants({ difficulty }), className)}>
      {difficulty}
    </span>
  );
}

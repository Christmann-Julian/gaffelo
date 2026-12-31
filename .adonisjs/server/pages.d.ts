import '@adonisjs/inertia/types'

import type React from 'react'
import type { Prettify } from '@adonisjs/core/types/common'

type ExtractProps<T> =
  T extends React.FC<infer Props>
    ? Prettify<Omit<Props, 'children'>>
    : T extends React.Component<infer Props>
      ? Prettify<Omit<Props, 'children'>>
      : never

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'account': ExtractProps<(typeof import('../../inertia/pages/account.tsx'))['default']>
    'analysis/progress': ExtractProps<(typeof import('../../inertia/pages/analysis/progress.tsx'))['default']>
    'analysis/reveal': ExtractProps<(typeof import('../../inertia/pages/analysis/reveal.tsx'))['default']>
    'auth/email_verified': ExtractProps<(typeof import('../../inertia/pages/auth/email_verified.tsx'))['default']>
    'auth/forgot_password': ExtractProps<(typeof import('../../inertia/pages/auth/forgot_password.tsx'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.tsx'))['default']>
    'auth/reset_password': ExtractProps<(typeof import('../../inertia/pages/auth/reset_password.tsx'))['default']>
    'auth/signup': ExtractProps<(typeof import('../../inertia/pages/auth/signup.tsx'))['default']>
    'auth/verify_email': ExtractProps<(typeof import('../../inertia/pages/auth/verify_email.tsx'))['default']>
    'courses/index': ExtractProps<(typeof import('../../inertia/pages/courses/index.tsx'))['default']>
    'courses/lesson': ExtractProps<(typeof import('../../inertia/pages/courses/lesson.tsx'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.tsx'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.tsx'))['default']>
    'games/index': ExtractProps<(typeof import('../../inertia/pages/games/index.tsx'))['default']>
    'games/show': ExtractProps<(typeof import('../../inertia/pages/games/show.tsx'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.tsx'))['default']>
    'legal': ExtractProps<(typeof import('../../inertia/pages/legal.tsx'))['default']>
    'onboarding/link_games': ExtractProps<(typeof import('../../inertia/pages/onboarding/link_games.tsx'))['default']>
    'pricing': ExtractProps<(typeof import('../../inertia/pages/pricing.tsx'))['default']>
    'progress': ExtractProps<(typeof import('../../inertia/pages/progress.tsx'))['default']>
    'puzzles/index': ExtractProps<(typeof import('../../inertia/pages/puzzles/index.tsx'))['default']>
    'puzzles/play': ExtractProps<(typeof import('../../inertia/pages/puzzles/play.tsx'))['default']>
    'puzzles/survival': ExtractProps<(typeof import('../../inertia/pages/puzzles/survival.tsx'))['default']>
    'today': ExtractProps<(typeof import('../../inertia/pages/today.tsx'))['default']>
    'training/limit': ExtractProps<(typeof import('../../inertia/pages/training/limit.tsx'))['default']>
    'training/session': ExtractProps<(typeof import('../../inertia/pages/training/session.tsx'))['default']>
    'training/summary': ExtractProps<(typeof import('../../inertia/pages/training/summary.tsx'))['default']>
    'victory': ExtractProps<(typeof import('../../inertia/pages/victory.tsx'))['default']>
  }
}

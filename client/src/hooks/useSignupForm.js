import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { signupSchema, signupDefaultValues } from '../schemas/signupSchema'

export function useSignupForm() {
  return useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: signupDefaultValues,
    mode: 'onTouched',
  })
}

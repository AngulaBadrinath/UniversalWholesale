import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { loginSchema, loginDefaultValues } from '../schemas/loginSchema'

export function useLoginForm() {
  return useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
    mode: 'onTouched',
  })
}

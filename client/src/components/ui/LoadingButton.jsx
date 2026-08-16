import { Button } from './Button'

export function LoadingButton({ loading = false, children, disabled, className = '', ...props }) {
  return (
    <Button {...props} loading={loading} disabled={loading || disabled} className={className}>
      {children}
    </Button>
  )
}

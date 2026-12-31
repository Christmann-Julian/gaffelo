import './flash.css'
import { usePage } from '@inertiajs/react'
import Icon from '~/components/icon'

export default function Flash() {
  const { success, error } = usePage().flash
  const message = error ?? success

  return (
    <div className="flash" role="status">
      {message && (
        <p key={message} className="flash__message">
          <Icon name={error ? 'cross' : 'check'} tone={error ? 'bad' : 'good'} />
          {message}
        </p>
      )}
    </div>
  )
}

import './account.css'
import { useRef } from 'react'
import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Trompelo from '~/components/trompelo'
import type { Data } from '@generated/data'
import { router, usePage } from '@inertiajs/react'
import Button, { buttonClass } from '~/components/button'
import ProgressBar from '~/components/progress_bar'
import { Form, Link } from '@adonisjs/inertia/react'
import SiteLayout, { Banner } from '~/layouts/site'
import LocaleSwitch from '~/components/locale_switch'
import Field, { PasswordField } from '~/components/field'

const PLATFORMS = [
  { id: 'lichess', name: 'Lichess' },
  { id: 'chess_com', name: 'Chess.com' },
] as const

interface Props {
  profile: { firstName: string | null; email: string }
  rating: number | null
  chessProfiles: {
    platform: 'lichess' | 'chess_com'
    username: string
    lastSyncedAt: string | null
  }[]
  plan: 'free' | 'premium'
  subscription: { endsAt: string | null; isEnding: boolean; isManaged: boolean } | null
  quota: { used: number; limit: number } | null
  preferences: { weeklyDigest: boolean; marketing: boolean }
  payments: Data.Payment[]
  paymentReceived: boolean
}

export default function Account(props: Props) {
  const { t } = useT()
  const { user } = usePage().props
  const { profile, rating } = props

  return (
    <SiteLayout title={t('account.title')}>
      <Banner
        title={t('account.title')}
        subtitle={rating ? t('account.elo', { name: user?.name ?? '', rating }) : user?.name}
        figure={<Trompelo pose="welcome" />}
      />
      <div className="site__content account wrap">
        <div className="account__column">
          <Card>
            <h2 className="account__title">{t('account.profile')}</h2>
            <Form route="account.update" className="form">
              {({ errors, processing }) => (
                <>
                  <Field
                    label={t('account.firstName')}
                    name="firstName"
                    defaultValue={profile.firstName ?? ''}
                    autoComplete="given-name"
                    maxLength={60}
                    error={errors.firstName}
                  />
                  <Field
                    label={t('form.email')}
                    name="email"
                    type="email"
                    defaultValue={profile.email}
                    autoComplete="email"
                    error={errors.email}
                    required
                  />
                  <div>
                    <Button type="submit" disabled={processing}>
                      {t('account.save')}
                    </Button>
                  </div>
                </>
              )}
            </Form>
          </Card>
          <Security />
        </div>
        <div className="account__column">
          <ChessAccounts profiles={props.chessProfiles} />
          <Plan {...props} />
          <Preferences preferences={props.preferences} />
        </div>
        <Payments payments={props.payments} />
        <Leaving />
      </div>
    </SiteLayout>
  )
}

function Security() {
  const { t } = useT()

  return (
    <Card>
      <h2 className="account__title">{t('account.security')}</h2>
      <Form route="account.password" className="form" resetOnSuccess resetOnError>
        {({ errors, processing }) => (
          <>
            <PasswordField
              label={t('account.currentPassword')}
              name="currentPassword"
              autoComplete="current-password"
              error={errors.currentPassword}
            />
            <PasswordField
              label={t('auth.newPassword')}
              name="password"
              autoComplete="new-password"
              minLength={8}
              note={t('form.eightCharacters')}
              error={errors.password}
            />
            <PasswordField
              label={t('account.confirmPassword')}
              name="passwordConfirmation"
              autoComplete="new-password"
              error={errors.passwordConfirmation}
            />
            <div>
              <Button type="submit" tone="secondary" disabled={processing}>
                {t('account.changePassword')}
              </Button>
            </div>
          </>
        )}
      </Form>
    </Card>
  )
}

function ChessAccounts({ profiles }: { profiles: Props['chessProfiles'] }) {
  const { t, day } = useT()

  return (
    <Card>
      <h2 className="account__title">{t('account.chess')}</h2>
      <ul className="account__list">
        {PLATFORMS.map(({ id, name }) => {
          const linked = profiles.find((item) => item.platform === id)
          return (
            <li key={id} className="account__item">
              <div className="account__text">
                <strong>{name}</strong>
                <p className="small">
                  {!linked
                    ? t('account.noProfile')
                    : linked.lastSyncedAt
                      ? t('account.synced', {
                          username: linked.username,
                          date: day(linked.lastSyncedAt),
                        })
                      : t('account.notSynced', { username: linked.username })}
                </p>
              </div>
              {linked ? (
                <>
                  <Link route="games.sync" as="button" className="link">
                    {t('account.sync')}
                  </Link>
                  <Link
                    route="account.unlink"
                    routeParams={{ platform: id }}
                    as="button"
                    className="link"
                  >
                    {t('account.remove')}
                  </Link>
                </>
              ) : (
                <Link route="onboarding.link" className={buttonClass('secondary')}>
                  {t('account.link')}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Plan({ plan, subscription, quota, paymentReceived }: Props) {
  const { t, day } = useT()
  const isPremium = plan === 'premium'
  const endsAt = subscription?.endsAt && day(subscription.endsAt, { year: 'numeric' })

  return (
    <Card tone="butter">
      <h2 className="account__title">{t('account.plan')}</h2>
      {paymentReceived && !isPremium && <strong role="status">{t('account.received')}</strong>}
      <p>{t(isPremium ? 'account.premiumPlan' : 'account.freePlan')}</p>
      {endsAt && (
        <p className="small">
          {t(
            !isPremium
              ? 'account.ended'
              : subscription.isEnding
                ? 'account.ends'
                : 'account.renews',
            { date: endsAt }
          )}
        </p>
      )}
      {quota && (
        <>
          <p className="account__quota small">
            {t('account.read')}
            <strong>{t('training.outOf', { count: quota.used, total: quota.limit })}</strong>
          </p>
          <ProgressBar value={quota.used} max={quota.limit} label={t('account.read')} />
        </>
      )}
      {!isPremium && (
        <Link route="pricing" className={buttonClass('secondary')}>
          {t('progress.discover')}
        </Link>
      )}
      {subscription?.isManaged && (
        <Form route="billing.portal">
          <Button type="submit" tone="secondary">
            {t('account.manage')}
          </Button>
        </Form>
      )}
    </Card>
  )
}

function Preferences({ preferences }: Pick<Props, 'preferences'>) {
  const { t } = useT()
  const save = (change: Partial<Props['preferences']>) =>
    router.put(
      localPath('/compte/preferences'),
      { ...preferences, ...change },
      { preserveScroll: true, preserveState: true }
    )
  const switches = [
    { name: 'weeklyDigest', title: t('account.digest'), text: t('account.digestText') },
    { name: 'marketing', title: t('account.marketing'), text: t('account.marketingText') },
  ] as const

  return (
    <Card>
      <h2 className="account__title">{t('account.preferences')}</h2>
      <ul className="account__list">
        <li className="account__item">
          <strong className="account__text">{t('nav.language')}</strong>
          <LocaleSwitch />
        </li>
        {switches.map(({ name, title, text }) => (
          <li key={name}>
            <label className="account__item">
              <span className="account__text">
                <strong>{title}</strong>
                <span className="small account__detail">{text}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={preferences[name]}
                onChange={(event) => save({ [name]: event.target.checked })}
              />
            </label>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Payments({ payments }: Pick<Props, 'payments'>) {
  const { t, locale, day } = useT()

  if (!payments.length) return null

  return (
    <div className="account__wide">
      <Card>
        <h2 className="account__title">{t('account.payments')}</h2>
        <ul className="account__list">
          {payments.map((payment) => (
            <li key={payment.id} className="account__item">
              <strong>{day(payment.paidAt, { year: 'numeric' })}</strong>
              <span className="account__text">
                {t('account.payment')},{' '}
                {new Intl.NumberFormat(locale, {
                  style: 'currency',
                  currency: payment.currency,
                }).format(payment.amountCents / 100)}
                , {t('account.paid')}
              </span>
              <a href={localPath(`/compte/factures/${payment.id}`)} className="link">
                {t('account.invoice')}
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function Leaving() {
  const { t } = useT()
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <div className="account__wide row">
      <Link route="session.destroy" as="button" className={buttonClass('secondary')}>
        {t('account.logout')}
      </Link>
      <a href={localPath('/compte/donnees')} className="link">
        {t('account.download')}
      </a>
      <button type="button" className="link" onClick={() => dialog.current?.showModal()}>
        {t('account.delete')}
      </button>
      <dialog ref={dialog} className="dialog">
        <h2>{t('account.delete')}</h2>
        <p>{t('account.deleteText')}</p>
        <Form route="account.destroy" className="form">
          {({ errors, processing }) => (
            <>
              <PasswordField
                label={t('form.password')}
                name="password"
                autoComplete="current-password"
                error={errors.password}
              />
              <div className="row">
                <Button onClick={() => dialog.current?.close()}>{t('account.cancel')}</Button>
                <Button type="submit" tone="secondary" disabled={processing}>
                  {t('account.deleteConfirm')}
                </Button>
              </div>
            </>
          )}
        </Form>
      </dialog>
    </div>
  )
}

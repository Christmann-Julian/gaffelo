import './pricing.css'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Trompelo from '~/components/trompelo'
import { usePage } from '@inertiajs/react'
import CheckList from '~/components/check_list'
import SiteLayout, { Banner } from '~/layouts/site'
import { Form, Link } from '@adonisjs/inertia/react'
import Button, { buttonClass } from '~/components/button'

const LINES = [1, 2, 3, 4, 5, 6] as const

export default function Pricing({ plan }: { plan: 'free' | 'premium' | null }) {
  const { t } = useT()
  const { user } = usePage().props

  return (
    <SiteLayout title={t('nav.pricing')}>
      <Banner
        title={t('pricing.title')}
        subtitle={t('pricing.intro')}
        figure={<Trompelo pose="cheering" />}
      />
      <div className="site__content wrap offers">
        <Card>
          <h2 className="offers__name">{t('pricing.free')}</h2>
          <p className="offers__price">{t('pricing.freePrice')}</p>
          <CheckList items={LINES.map((line) => t(`pricing.free${line}`))} />
          <div className="offers__action">
            {plan === null && (
              <Link route="signup.create" className={buttonClass('secondary', true)}>
                {t('nav.signupFree')}
              </Link>
            )}
            {plan === 'free' && <strong>{t('pricing.current')}</strong>}
          </div>
        </Card>
        <Card tone="butter">
          <h2 className="offers__name">{t('pricing.premium')}</h2>
          <p className="offers__price">
            {t('pricing.premiumPrice')} <small>{t('pricing.perMonth')}</small>
          </p>
          <CheckList items={LINES.map((line) => t(`pricing.premium${line}`))} />
          <div className="offers__action">
            {plan === 'premium' && <strong>{t('pricing.current')}</strong>}
            {plan !== 'premium' && user && (
              <Form route="billing.checkout">
                {({ processing }) => (
                  <Button type="submit" wide disabled={processing}>
                    {t('pricing.upgrade')}
                  </Button>
                )}
              </Form>
            )}
            {!user && (
              <Link route="signup.create" className={buttonClass('primary', true)}>
                {t('pricing.upgrade')}
              </Link>
            )}
          </div>
        </Card>
      </div>
    </SiteLayout>
  )
}

import './legal.css'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import SiteLayout, { Banner } from '~/layouts/site'

interface Props {
  topic: 'notice' | 'privacy' | 'terms'
  updated: string
  intro: string
  sections: { title: string; text: string[] }[]
}

export default function Legal({ topic, updated, intro, sections }: Props) {
  const { t, day } = useT()

  return (
    <SiteLayout title={t(`legal.${topic}`)}>
      <Banner
        title={t(`legal.${topic}`)}
        subtitle={t('legal.updated', { date: day(updated, { month: 'long', year: 'numeric' }) })}
      />
      <div className="site__content wrap">
        <Card>
          <div className="legal">
            <p>{intro}</p>
            {sections.map((section) => (
              <section key={section.title} className="legal__section">
                <h2 className="legal__title">{section.title}</h2>
                {section.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </Card>
      </div>
    </SiteLayout>
  )
}

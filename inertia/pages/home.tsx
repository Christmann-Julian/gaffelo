import './home.css'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Board from '~/components/board'
import Gauge from '~/components/gauge'
import SiteLayout from '~/layouts/site'
import { usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import Landscape from '~/components/landscape'
import CheckList from '~/components/check_list'
import PlatformForm from '~/components/platform_form'
import Trompelo, { Speech } from '~/components/trompelo'
import Adversary, { ADVERSARIES } from '~/components/adversary'

const EXAMPLE = 'r1bqkb1r/pppp1Np1/2n2n1p/4p3/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5'

export default function Home() {
  const { t } = useT()
  const { errors } = usePage().props

  return (
    <SiteLayout title="">
      <section className="hero" id="start">
        <div className="hero__scenery">
          <Landscape path />
        </div>
        <div className="hero__inner wrap">
          <div className="hero__card">
            <h1>{t('home.title')}</h1>
            <p>{t('home.intro')}</p>
            <PlatformForm />
            <p className="hero__note">{t('home.note')}</p>
          </div>
          <div className="hero__stage">
            <p className="hero__speech">
              {t(errors?.username ? 'home.speechError' : 'home.speech')}
            </p>
            <div className="hero__trompelo">
              <Trompelo pose={errors?.username ? 'thinking' : 'welcome'} />
            </div>
            <div className="hero__adversary">
              <Adversary name="shadow" />
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__inner wrap">
          <h2>{t('home.how')}</h2>
          <ol className="steps">
            {([1, 2, 3] as const).map((number) => (
              <li key={number} className="steps__item">
                <div className={`steps__scene steps__scene--${number}`}>
                  {number === 2 ? (
                    <Adversary name="shadow" />
                  ) : (
                    <Trompelo pose={number === 1 ? 'thinking' : 'victory'} />
                  )}
                </div>
                <div className="steps__text">
                  <span className="steps__number">{number}</span>
                  <div>
                    <h3>{t(`home.step${number}`)}</h3>
                    <p className="small">{t(`home.step${number}Text`)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--night">
        <div className="band__inner wrap">
          <h2 className="band__title">{t('home.which')}</h2>
          <p className="band__text">{t('home.whichText')}</p>
          <ul className="creatures">
            {ADVERSARIES.map((name) => (
              <li key={name} className="creatures__item">
                <div className="creatures__face">
                  <Adversary name={name} />
                </div>
                <h3>{t(`adversary.${name}.name`)}</h3>
                <p className="small">{t(`adversary.${name}.short`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band--stage">
        <div className="band__inner band__inner--split wrap">
          <Board
            fen={EXAMPLE}
            orientation="black"
            lastMove="g5f7"
            arrows={[
              { from: 'f7', to: 'd8' },
              { from: 'f7', to: 'h8' },
            ]}
          />
          <div className="band__column">
            <h2>{t('home.replay')}</h2>
            <p>{t('home.replayText')}</p>
            <Speech pose="explaining">{t('home.replaySpeech')}</Speech>
            <p>{t('home.replayNote')}</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__inner wrap">
          <h2 className="band__title">{t('home.real')}</h2>
          <p className="band__text">{t('home.realText')}</p>
          <div className="columns">
            {(['start', 'later', 'beaten'] as const).map((stage, index) => (
              <Card key={stage}>
                <div className={`retreat retreat--${stage}`}>
                  {stage === 'beaten' ? <Trompelo pose="crowned" /> : <Adversary name="shadow" />}
                </div>
                <h3>{t(`home.${stage}`)}</h3>
                <p className="small">{t(`home.${stage}Text`)}</p>
                <Gauge start={9} count={[9, 4, 2][index]} total={20} />
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--stage">
        <div className="band__inner wrap">
          <h2 className="band__title">{t('home.offers')}</h2>
          <div className="columns">
            {(['guest', 'free', 'premium'] as const).map((offer) => (
              <Card key={offer} tone={offer === 'free' ? 'butter' : 'white'}>
                <h3>{t(`home.${offer}`)}</h3>
                <p className="small">{t(`home.${offer}Text`)}</p>
                <CheckList items={([1, 2, 3, 4] as const).map((n) => t(`home.${offer}${n}`))} />
                <div className="columns__action">
                  {offer === 'guest' && (
                    <Link route="puzzles.index" className={buttonClass('secondary', true)}>
                      {t('home.guestAction')}
                    </Link>
                  )}
                  {offer === 'free' && (
                    <Link route="signup.create" className={buttonClass('primary', true)}>
                      {t('nav.signupFree')}
                    </Link>
                  )}
                  {offer === 'premium' && (
                    <Link route="pricing" className={buttonClass('secondary', true)}>
                      {t('home.premiumAction')}
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__inner band__inner--questions wrap">
          <h2>{t('home.questions')}</h2>
          <div className="questions">
            {([1, 2, 3, 4] as const).map((number) => (
              <details key={number} className="questions__item" open={number === 1}>
                <summary>{t(`home.q${number}`)}</summary>
                <p className="small">{t(`home.a${number}`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="hero hero--last">
        <div className="hero__scenery">
          <Landscape path light />
        </div>
        <div className="hero__inner hero__inner--last wrap">
          <div className="hero__last">
            <h2>{t('home.last')}</h2>
            <a href="#start" className={buttonClass()}>
              {t('form.analyze')}
            </a>
          </div>
          <div className="hero__trompelo hero__trompelo--last">
            <Trompelo pose="cheering" />
          </div>
        </div>
      </section>
    </SiteLayout>
  )
}

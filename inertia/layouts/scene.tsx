import './scene.css'
import type { ReactNode } from 'react'
import AnalysisNotice from '~/components/analysis_notice'
import Flash from '~/components/flash'
import { Head } from '@inertiajs/react'
import Trompelo, { type Pose } from '~/components/trompelo'
import Header, { TabBar } from '~/layouts/header'
import Landscape, { type Weather } from '~/components/landscape'

interface Props {
  title: string
  pose: Pose
  speech?: string
  weather?: Weather
  withNav?: boolean
  extra?: ReactNode
  children: ReactNode
}

export default function SceneLayout(props: Props) {
  const { title, pose, speech, weather, withNav, extra, children } = props

  return (
    <div className={`scene ${withNav ? 'scene--nav' : ''}`}>
      <Head title={title} />
      <Header bare={!withNav} />
      <div className="scene__scenery">
        <Landscape weather={weather} path />
      </div>
      <main className="scene__inner wrap">
        <div className="scene__stage">
          {speech && <p className="scene__speech">{speech}</p>}
          <div className="scene__trompelo">
            <Trompelo pose={pose} />
          </div>
          {extra && <div className="scene__extra">{extra}</div>}
        </div>
        <section className="scene__card">
          <AnalysisNotice />
          {children}
        </section>
      </main>
      {withNav && <TabBar />}
      <Flash />
    </div>
  )
}
